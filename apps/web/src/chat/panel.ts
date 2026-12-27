// The chat widget's UI, loaded only once the launcher appears (see components/ChatWidget.astro).
// Plain DOM, no framework. Text from the AI is always inserted as text (never HTML); only site paths,
// the owners' email and Airbnb short links become links.
import { track } from "../lib/track";
import css from "./panel.css?raw";
import config from "../../../../villa.config.json";

type Msg = { role: "user" | "assistant"; content: string; handoff?: boolean };
type Villa = { slug: string; name: string; path: string; guests: number; place: string };
type Data = { lang: "en" | "es"; avatar: string; villas: Villa[]; ui: Record<string, any>; email: string; contact: string };

const MAX_USER_MESSAGES = 12; // same as the Worker
const MAX_CHARS = 500;

const store = (() => { try { return window.sessionStorage; } catch { return null; } })();
const get = (k: string) => store?.getItem(k) ?? null;
const set = (k: string, v: string) => { try { store?.setItem(k, v); } catch { /* ignore */ } };

function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...kids: (Node | string)[]) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids);
  return el;
}

const icon = (path: string, size = 24) => {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("width", String(size));
  s.setAttribute("height", String(size));
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = path; // static, ours
  return s;
};
const CHAT_ICON = '<path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.6 3.4 6.1L4.6 21l4.3-2.4c1 .3 2 .4 3.1.4 5.5 0 10-3.6 10-8s-4.5-8-10-8Z"/>';
const CLOSE_ICON = '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/>';
const SEND_ICON = '<path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/>';

// Turn plain text into text nodes + safe links.
// (config.email is the only address that becomes a link.)
const LINK = new RegExp(`(${config.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}|${/(?:https?:\/\/)?(?:www\.)?airbnb\.[a-z.]+\/h\/[a-z0-9-]+|(?<=^|[\s(“"'])\/(?:[a-z0-9-]+\/)+(?:#[a-z-]+)?/.source})`, "gi");
function rich(text: string, onNav: () => void) {
  const frag = document.createDocumentFragment();
  for (const [i, line] of text.split(/\n+/).entries()) {
    if (i) frag.append(h("br"));
    let last = 0;
    for (const m of line.matchAll(LINK)) {
      const raw = m[0];
      frag.append(line.slice(last, m.index));
      let href = raw;
      let external = false;
      if (raw.includes("@")) href = `mailto:${raw}`;
      else if (raw.includes("airbnb.")) { href = raw.startsWith("http") ? raw : `https://${raw}`; external = true; }
      const a = h("a", external ? { href, target: "_blank", rel: "noopener" } : { href }, raw);
      if (!external) a.addEventListener("click", onNav);
      frag.append(a);
      last = (m.index ?? 0) + raw.length;
    }
    frag.append(line.slice(last));
  }
  return frag;
}

export function mount(root: HTMLElement, { open: openNow = false } = {}) {
  const d: Data = JSON.parse(root.dataset.chat!);
  const ui = d.ui;
  const style = h("style");
  style.textContent = css;
  document.head.append(style);
  root.hidden = false;
  root.className = "ovc";

  const here = location.pathname;
  const villa = d.villas.find((v) => here.includes(`/${v.slug}/`));
  let log: Msg[] = (() => { try { return JSON.parse(get("ovc-log") ?? "[]"); } catch { return []; } })();
  const save = () => set("ovc-log", JSON.stringify(log.slice(-40)));
  const userCount = () => log.filter((m) => m.role === "user").length;

  // ---- Launcher and greeting bubble ----
  const launcher = h("button", { class: "ovc-launcher", type: "button", "aria-label": ui.open, "aria-expanded": "false", "aria-controls": "ovc-panel" });
  launcher.append(icon(CHAT_ICON, 26), icon(CLOSE_ICON, 22));
  root.append(launcher);

  let bubble: HTMLElement | null = null;
  if (!get("ovc-greeted") && !openNow) {
    set("ovc-greeted", "1");
    const text = h("button", { type: "button", class: "ovc-bubble-text" }, ui.bubble);
    const x = h("button", { type: "button", class: "ovc-bubble-x", "aria-label": ui.dismiss });
    x.append(icon(CLOSE_ICON, 14));
    bubble = h("div", { class: "ovc-bubble" }, h("img", { src: d.avatar, alt: "", width: "28", height: "28" }), text, x);
    text.addEventListener("click", () => openByVisitor("bubble"));
    x.addEventListener("click", () => { bubble?.remove(); bubble = null; launcher.focus(); });
    root.append(bubble);
  }
  requestAnimationFrame(() => root.classList.add("ovc-in"));

  // ---- Panel (built on first open) ----
  let panel: HTMLElement | null = null;
  let logEl: HTMLElement, chipsEl: HTMLElement, form: HTMLFormElement, input: HTMLTextAreaElement, sendBtn: HTMLButtonElement;
  let busy = false;

  const closeIfNav = () => { if (matchMedia("(max-width: 560px)").matches) closePanel(false); };

  function bookBlock() {
    const box = h("div", { class: "ovc-book" }, h("span", { class: "ovc-book-title" }, ui.bookTitle));
    if (villa) {
      const hasForm = !!document.getElementById("availability");
      const a = h("a", { class: "ovc-btn", href: hasForm ? "#availability" : `${villa.path}#availability` }, `${ui.bookHere} · ${villa.name}`);
      a.addEventListener("click", () => closePanel(false));
      box.append(a);
    } else {
      const row = h("div", { class: "ovc-book-row" });
      for (const v of d.villas) {
        const a = h("a", { class: "ovc-btn ghost", href: `${v.path}#availability` }, h("strong", {}, v.name), h("small", {}, `${v.place} · ${v.guests} ${ui.guests}`));
        row.append(a);
      }
      box.append(h("span", { class: "ovc-book-lead" }, ui.bookPick), row);
    }
    return box;
  }

  function bubbleFor(m: Msg, i: number) {
    const el = h("div", { class: `ovc-msg ${m.role === "user" ? "me" : "ai"}` });
    if (m.role === "user") el.textContent = m.content;
    else el.append(rich(m.content, closeIfNav));
    const wrap = h("div", { class: `ovc-row ${m.role === "user" ? "me" : "ai"}` }, el);
    if (m.handoff && i === log.length - 1) {
      const b = h("button", { type: "button", class: "ovc-link-btn" }, ui.handoffBtn);
      b.addEventListener("click", () => showHandoff());
      wrap.append(b);
    }
    return wrap;
  }

  function render() {
    logEl.replaceChildren(bubbleFor({ role: "assistant", content: ui.hello }, -1), ...log.map(bubbleFor));
    chipsEl.hidden = log.length > 0;
    const full = userCount() >= MAX_USER_MESSAGES;
    input.disabled = full;
    sendBtn.disabled = full || busy;
    if (full) logEl.append(note(ui.limit, true));
    scroll();
  }
  const scroll = () => requestAnimationFrame(() => { logEl.scrollTop = logEl.scrollHeight; });

  function note(text: string, withHandoff = false) {
    const n = h("div", { class: "ovc-note" }, text);
    if (withHandoff) {
      const b = h("button", { type: "button", class: "ovc-link-btn" }, ui.handoffBtn);
      b.addEventListener("click", () => showHandoff());
      n.append(" ", b);
    }
    return n;
  }

  async function ask(q: string) {
    q = q.trim().slice(0, MAX_CHARS);
    if (!q || busy || userCount() >= MAX_USER_MESSAGES) return;
    busy = true;
    track("chat_question", userCount() ? "follow_up" : "first");
    log.push({ role: "user", content: q });
    save();
    render();
    const typing = h("div", { class: "ovc-row ai" }, h("div", { class: "ovc-msg ai ovc-typing", "aria-label": ui.typing }, h("span"), h("span"), h("span")));
    logEl.append(typing);
    scroll();
    let reply: Msg | null = null;
    let problem = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang: d.lang, page: here, messages: log.map(({ role, content }) => ({ role, content })) }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.reply) reply = { role: "assistant", content: body.reply, handoff: !!body.handoff };
      else problem = res.status === 429 && body.error === "rate_limited" ? ui.slowDown : ui.error;
    } catch {
      problem = ui.error;
    }
    busy = false;
    typing.remove();
    if (reply) { log.push(reply); save(); render(); }
    else { log.pop(); save(); render(); logEl.append(note(problem, true)); input.value = q; scroll(); }
    if (!matchMedia("(pointer: coarse)").matches) input.focus();
  }

  function showHandoff() {
    logEl.querySelector(".ovc-form")?.remove();
    const lastQ = input.value.trim() || ([...log].reverse().find((m) => m.role === "user")?.content ?? "");
    chipsEl.hidden = true;
    const id = (s: string) => `ovc-f-${s}`;
    const field = (name: string, label: string, el: HTMLElement) => { el.id = id(name); el.setAttribute("name", name); return h("label", { for: id(name) }, label, el); };
    const f = h("form", { class: "ovc-form", novalidate: "" }) as HTMLFormElement;
    const name = h("input", { autocomplete: "name", required: "", maxlength: "80" });
    const email = h("input", { type: "email", autocomplete: "email", required: "", maxlength: "254" });
    const phone = h("input", { type: "tel", autocomplete: "tel", inputmode: "tel", maxlength: "40" });
    const dates = h("input", { maxlength: "120", placeholder: ui.datesHint });
    // Email is always required, even when a phone number is given: the owners answers by email.
    const emailEl = email as HTMLInputElement;
    emailEl.addEventListener("invalid", () => emailEl.setCustomValidity(emailEl.validity.valid ? "" : ui.emailRequired));
    emailEl.addEventListener("input", () => emailEl.setCustomValidity(""));
    const question = h("textarea", { rows: "3", required: "", maxlength: "2000" });
    (question as HTMLTextAreaElement).value = lastQ;
    const hp = h("input", { name: "website", tabindex: "-1", autocomplete: "off", class: "ovc-hp", "aria-hidden": "true" });
    const submit = h("button", { class: "ovc-btn", type: "submit" }, ui.submit) as HTMLButtonElement;
    const status = h("p", { class: "ovc-status", role: "status" });
    f.append(h("p", { class: "ovc-form-title" }, ui.formTitle), field("name", ui.name, name), field("email", ui.email, email), field("phone", ui.phone, phone), field("dates", ui.dates, dates), field("question", ui.question, question), hp, h("p", { class: "ovc-small" }, ui.privacy), submit, status);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      submit.disabled = true;
      submit.textContent = ui.sending;
      const payload = {
        lang: d.lang, page: here,
        name: (name as HTMLInputElement).value, email: emailEl.value.trim(), phone: (phone as HTMLInputElement).value.trim(),
        dates: (dates as HTMLInputElement).value, question: (question as HTMLTextAreaElement).value,
        website: (hp as HTMLInputElement).value,
        transcript: log.map(({ role, content }) => ({ role, content })),
      };
      let ok = false;
      try {
        const res = await fetch("/api/handoff", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
        ok = res.ok;
      } catch { /* fall through */ }
      if (ok) {
        track("chat_handoff");
        f.replaceWith(note(ui.sent.replace("{email}", payload.email)));
        scroll();
        return;
      }
      // No-DNS fallback: the visitor's own email app, prefilled.
      const body = `${payload.question}\n\n${ui.dates}: ${payload.dates || "-"}\n${ui.name}: ${payload.name}\nEmail: ${payload.email}${payload.phone ? `\n${ui.phone}: ${payload.phone}` : ""}\n\n---\n${payload.transcript.map((m) => `${m.role === "user" ? "Me" : "Assistant"}: ${m.content}`).join("\n\n")}`.slice(0, 1800);
      const href = `mailto:${d.email}?subject=${encodeURIComponent(`Website chat: ${payload.name}`)}&body=${encodeURIComponent(body)}`;
      status.replaceChildren(ui.failed + " ", h("a", { href }, ui.emailUs), " · ", h("a", { href: `mailto:${d.email}` }, d.email));
      submit.disabled = false;
      submit.textContent = ui.submit;
    });
    logEl.append(f);
    scroll();
    (name as HTMLInputElement).focus({ preventScroll: true });
  }

  function build() {
    const close = h("button", { type: "button", class: "ovc-icon-btn", "aria-label": ui.close });
    close.append(icon(CLOSE_ICON, 20));
    close.addEventListener("click", () => closePanel());
    const restart = h("button", { type: "button", class: "ovc-text-btn" }, ui.restart);
    restart.addEventListener("click", () => { log = []; save(); render(); input.focus(); });
    const header = h("header", { class: "ovc-head" },
      h("img", { src: d.avatar, alt: "", width: "36", height: "36" }),
      h("div", { class: "ovc-head-text" }, h("h2", { id: "ovc-title" }, ui.title), h("p", {}, ui.subtitle)),
      restart, close);

    logEl = h("div", { class: "ovc-log", role: "log", "aria-live": "polite", "aria-relevant": "additions" });
    chipsEl = h("div", { class: "ovc-chips" });
    for (const c of ui.chips as string[]) {
      const b = h("button", { type: "button", class: "ovc-chip" }, c);
      b.addEventListener("click", () => ask(c));
      chipsEl.append(b);
    }
    input = h("textarea", { id: "ovc-q", rows: "1", maxlength: String(MAX_CHARS), placeholder: ui.placeholder, enterkeyhint: "send" }) as HTMLTextAreaElement;
    sendBtn = h("button", { type: "submit", class: "ovc-send", "aria-label": ui.send }) as HTMLButtonElement;
    sendBtn.append(icon(SEND_ICON, 20));
    form = h("form", { class: "ovc-input" }, h("label", { for: "ovc-q", class: "sr-only" }, ui.label), input, sendBtn) as HTMLFormElement;
    form.addEventListener("submit", (e) => { e.preventDefault(); const q = input.value; input.value = ""; grow(); ask(q); });
    const grow = () => { input.style.height = "auto"; input.style.height = `${Math.min(input.scrollHeight, 110)}px`; };
    input.addEventListener("input", grow);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });

    const ask2 = h("button", { type: "button", class: "ovc-link-btn" }, ui.askFamily);
    ask2.addEventListener("click", () => showHandoff());
    const foot = h("p", { class: "ovc-foot" }, `${ui.foot} `, ask2);

    panel = h("div", { id: "ovc-panel", class: "ovc-panel", role: "dialog", "aria-modal": "false", "aria-labelledby": "ovc-title", tabindex: "-1" },
      header, bookBlock(), logEl, chipsEl, form, foot);
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanel(); });
    root.append(panel);
    render();
  }

  function openPanel() {
    bubble?.remove();
    bubble = null;
    if (!panel) build();
    root.classList.add("ovc-open");
    launcher.setAttribute("aria-expanded", "true");
    launcher.setAttribute("aria-label", ui.close);
    set("ovc-open", "1");
    scroll();
    if (matchMedia("(pointer: coarse)").matches) panel!.focus({ preventScroll: true });
    else input.focus({ preventScroll: true });
  }
  // Counted once per page, and only when the visitor opens it (not when it reopens by itself on the next page).
  let counted = false;
  function openByVisitor(place: string) {
    if (!counted) track("chat_open", place);
    counted = true;
    openPanel();
  }
  function closePanel(refocus = true) {
    root.classList.remove("ovc-open");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-label", ui.open);
    set("ovc-open", "");
    if (location.hash === "#chat") history.replaceState(null, "", location.pathname + location.search);
    if (refocus) launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener("click", () => (root.classList.contains("ovc-open") ? closePanel() : openByVisitor("launcher")));
  document.addEventListener("ovc:open", () => openByVisitor("link"));
  if (openNow) openByVisitor("link");
  else if (get("ovc-open")) openPanel();
}
