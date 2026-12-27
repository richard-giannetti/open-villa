// Who can read and do what, checked through the real API of a local stack with the demo data.
// Run: supabase db reset && pnpm test:db
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const config = JSON.parse(readFileSync(new URL("../../villa.config.json", import.meta.url), "utf8"));
const API = process.env.SUPABASE_URL ?? "http://127.0.0.1:54321";
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY ?? config.supabasePublishableKey;
assert.match(API, /127\.0\.0\.1|localhost/, "these tests write data: local database only");

const call = async (path, { token, method = "GET", body } = {}) => {
  const res = await fetch(API + path, {
    method,
    headers: { apikey: KEY, ...(token && { Authorization: `Bearer ${token}` }), "Content-Type": "application/json", Prefer: "return=representation" },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};
const rpc = (fn, body, token) => call(`/rest/v1/rpc/${fn}`, { method: "POST", body, token });
const signIn = async (who) => {
  const { data } = await call("/auth/v1/token?grant_type=password", { method: "POST", body: { email: `${who}@example.com`, password: "open-villa-demo" } });
  assert.ok(data.access_token, `sign-in failed for ${who}`);
  return data.access_token;
};
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const PRIVATE = ["reservations", "guests", "travellers", "checkins", "invoices", "transactions", "booking_requests", "company_settings", "email_settings", "emails", "profiles", "staff_members", "units", "properties", "pricing", "promo_codes", "quotes", "messages_sent"];

test("a visitor can't read any private table", async () => {
  for (const t of PRIVATE) {
    const { status, data } = await call(`/rest/v1/${t}?select=*&limit=1`);
    assert.ok(status === 401 || status === 403 || (Array.isArray(data) && data.length === 0), `${t}: ${status} ${JSON.stringify(data)}`);
  }
});
test("a visitor can't sign up", async () => {
  const { status } = await call("/auth/v1/signup", { method: "POST", body: { email: "stranger@example.org", password: "long-enough-password" } });
  assert.ok(status >= 400);
});
test("a visitor gets a price and can send a request, which stays private", async () => {
  const stay = { p_villa: "villa-alba", p_check_in: day(60), p_check_out: day(64) };
  const quote = await rpc("quote", { ...stay, p_guests: 4 });
  assert.equal(quote.data.available, true);
  assert.ok(quote.data.options[0].total > 0);
  const sent = await rpc("request_booking", { ...stay, p_adults: 4, p_children: 0, p_plan: "standard", p_promo: null, p_name: "Test Visitor", p_email: `t${Date.now()}@example.org`, p_phone: "", p_message: "", p_language: "en" });
  assert.equal(sent.data.ok, true);
  const seen = await call("/rest/v1/booking_requests?select=name", { token: await signIn("manager") });
  assert.ok(seen.data.some((r) => r.name === "Test Visitor"));
});
test("booked dates aren't offered", async () => {
  const { data } = await rpc("quote", { p_villa: "villa-alba", p_check_in: day(3), p_check_out: day(6), p_guests: 2 });
  assert.equal(data.available, false);
});
test("a wrong check-in or quote link shows nothing", async () => {
  for (const fn of ["checkin_get", "quote_page"]) {
    const { data } = await rpc(fn, { p_token: "not-a-real-token" });
    assert.ok(data === null || data.error || data.status === undefined, JSON.stringify(data));
  }
});
test("staff see stays, but not money or guest details", async () => {
  const token = await signIn("cleaner");
  for (const t of ["reservations", "guests", "transactions", "invoices", "company_settings"]) {
    const { data } = await call(`/rest/v1/${t}?select=*&limit=1`, { token });
    assert.ok(!Array.isArray(data) || data.length === 0, t);
  }
  const { data } = await rpc("staff_stays", {}, token);
  assert.ok(data.length > 0);
  assert.ok(!("total_amount" in data[0]) && !("notes" in data[0]));
});
test("staff can't make themselves owner", async () => {
  const token = await signIn("cleaner");
  await call("/rest/v1/profiles?full_name=eq.Kim%20Demo", { method: "PATCH", body: { role: "owner" }, token });
  const { data } = await call("/rest/v1/profiles?select=role&full_name=eq.Kim%20Demo", { token: await signIn("owner") });
  assert.equal(data[0].role, "staff");
});
test("the database refuses a double booking", async () => {
  const token = await signIn("manager");
  const stay = { unit_id: "00000000-0000-4000-c000-000000000001", kind: "booking", status: "confirmed", source: "direct", check_in: day(3), check_out: day(5), adults: 2, children: 0 };
  const { data } = await call("/rest/v1/reservations", { method: "POST", body: stay, token });
  assert.equal(data.code, "23P01");
});
test("the chat's facts are readable without signing in, and only those", async () => {
  const { data } = await rpc("chat_config", {});
  assert.match(data.facts, /Villa Alba/);
});
