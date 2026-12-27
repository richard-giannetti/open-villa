// The chat's Worker with a fake AI, KV and email service: limits, who may call it, and what happens when parts are
// missing. Run: pnpm test
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { build } = createRequire(import.meta.url)("esbuild");

const entry = fileURLToPath(new URL("./worker.ts", import.meta.url));
const { outputFiles } = await build({ entryPoints: [entry], bundle: true, format: "esm", write: false, loader: { ".md": "text" } });
const code = Buffer.from(outputFiles[0].contents).toString("base64");
let n = 0;
const fresh = async () => (await import(`data:text/javascript;base64,${code}#${n++}`)).default; // new module = empty memory

const ORIGIN = "https://example.com";
const facts = { facts: "## Villa Alba\n- The pool is 12 m long.", extra_rules: "Always sign off warmly.", daily_neurons: 1000, daily_handoffs: 1 };
let worker, kv, env, sent, prompts, supabaseUp;
const ctx = { waitUntil: (p) => p };

beforeEach(async () => {
  worker = await fresh();
  kv = new Map(); sent = []; prompts = []; supabaseUp = true;
  globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("chat_config")) { if (!supabaseUp) throw new Error("down"); return Response.json(facts); }
    if (String(url).includes("resend")) { sent.push(JSON.parse(init.body)); return Response.json({ id: "1" }); }
    throw new Error(`unexpected call: ${url}`);
  };
  env = {
    ASSETS: { fetch: async () => new Response("page") },
    AI: { run: async (model, input) => { prompts.push({ model, input }); return { response: "The pool is 12 m long.", usage: { neurons: 90 } }; } },
    CHAT_KV: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => void kv.set(k, v) },
    RESEND_API_KEY: "test",
  };
});
const call = (path, body, origin = ORIGIN) =>
  worker.fetch(new Request(`${ORIGIN}${path}`, { method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify(body) }), env, ctx);
const ask = (content, origin) => call("/api/chat", { lang: "en", page: "/villa-alba/", messages: [{ role: "user", content }] }, origin);
const question = { name: "Kim", email: "kim@example.org", question: "Are dogs welcome?", transcript: [] };

test("answers from the facts edited in the PMS", async () => {
  const res = await ask("How long is the pool?");
  assert.deepEqual(await res.json(), { reply: "The pool is 12 m long.", handoff: false });
  const system = prompts[0].input.messages[0].content;
  assert.match(system, /The pool is 12 m long/);
  assert.match(system, /Always sign off warmly/);
  assert.match(system, /Never state or estimate prices/);
});
test("falls back to the bundled facts when the database is down", async () => {
  supabaseUp = false;
  assert.equal((await ask("Pool?")).status, 200);
  assert.match(prompts[0].input.messages[0].content, /Casa Marea/);
});
test("offers the owners when it doesn't know, without showing the token", async () => {
  env.AI.run = async () => ({ response: "I'm not sure. [HANDOFF]" });
  assert.deepEqual(await (await ask("Dogs?")).json(), { reply: "I'm not sure.", handoff: true });
});
test("stops calling the AI once the day's budget is spent", async () => {
  kv.set(`neurons:${new Date().toISOString().slice(0, 10)}`, "1000");
  assert.equal((await (await ask("Pool?")).json()).limited, true);
  assert.equal(prompts.length, 0);
});
test("other websites can't call it", async () => {
  assert.equal((await ask("Pool?", "https://evil.example")).status, 403);
  assert.equal((await ask("Pool?", "https://example.com.evil.example")).status, 403);
});
test("rejects long messages and long conversations", async () => {
  assert.equal((await ask("x".repeat(501))).status, 413);
  assert.equal((await call("/api/chat", { messages: Array(13).fill({ role: "user", content: "hi" }) })).status, 429);
});
test("emails a question to the owners, up to the daily limit", async () => {
  assert.equal((await call("/api/handoff", question)).status, 200);
  assert.equal(sent[0].reply_to, "kim@example.org");
  assert.deepEqual(sent[0].to, ["hello@example.com"]);
  assert.equal((await call("/api/handoff", question)).status, 429);
});
test("drops bots that fill the hidden field", async () => {
  assert.equal((await call("/api/handoff", { ...question, website: "x" })).status, 200);
  assert.equal(sent.length, 0);
});
test("says so when the chat isn't set up, and still serves the site", async () => {
  delete env.AI; delete env.RESEND_API_KEY;
  assert.equal((await ask("Pool?")).status, 503);
  assert.equal((await call("/api/handoff", question)).status, 503);
  assert.equal(await (await worker.fetch(new Request(`${ORIGIN}/`), env, ctx)).text(), "page");
});
