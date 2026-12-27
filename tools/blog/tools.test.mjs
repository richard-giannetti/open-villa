import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("../..", import.meta.url).pathname;
const run = (args, env = {}, nodeArgs = []) => {
  const r = spawnSync(process.execPath, [...nodeArgs, ...args], { cwd: root, encoding: "utf8", env: { PATH: process.env.PATH, ...env } });
  return { code: r.status, out: r.stdout + r.stderr, stdout: r.stdout };
};
const check = (dir) => run(["tools/blog/check-posts.mjs", "--posts", dir]);

function posts({ title = "Harbour towns worth a day", links = "[a](/villa-alba/) [b](/casa-marea/)", date = "2099-01-01" } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "posts-"));
  const post = (path, extra) => {
    mkdirSync(join(dir, path), { recursive: true });
    const faq = [1, 2, 3].map((n) => `  - q: "Question ${n}?"\n    a: "Answer."`).join("\n");
    writeFileSync(join(dir, path, "index.md"), `---\ntitle: "${title}"\ndescription: "${"d".repeat(150)}"\npubDate: "${date}"\ncategories: ["towns"]\ncover: "./cover.jpg"\n${extra}faq:\n${faq}\n---\n\n${"word ".repeat(1000)}\n\n${links}\n`);
  };
  post("harbour-towns", "");
  post("es/pueblos-con-puerto", 'translationOf: "harbour-towns"\n');
  return dir;
}

test("a post that follows the rules passes", () => {
  const r = check(posts());
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /2 posts checked: 0 errors, 0 warnings/);
});

test("a new post that breaks a rule fails; an old one only gets a warning", () => {
  const bad = { title: "x".repeat(70), links: "" };
  const fresh = check(posts(bad));
  assert.equal(fresh.code, 1);
  assert.match(fresh.out, /title is 70 characters/);
  assert.match(fresh.out, /0 links to other pages/);
  assert.equal(check(posts({ ...bad, date: "2020-01-01" })).code, 0);
});

test("keyword tools say which key is missing", () => {
  assert.match(run(["tools/blog/keywords.mjs", "gsc"]).out, /Set GSC_CREDENTIALS/);
  assert.match(run(["tools/blog/keywords.mjs", "bing", "x"]).out, /Set BING_API_KEY/);
});

test("the Search Console report signs in and finds searches with no post", () => {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
  const dir = mkdtempSync(join(tmpdir(), "gsc-"));
  writeFileSync(join(dir, "fake.mjs"), `globalThis.fetch = async (url, o) => {
    if (String(url).includes("oauth2")) return Response.json({ access_token: "t" });
    if (o.headers.authorization !== "Bearer t") return Response.json({}, { status: 401 });
    const byQuery = JSON.parse(o.body).dimensions.length === 2;
    const row = (q, p, position) => ({ keys: byQuery ? [q, p] : [p], clicks: 1, impressions: 50, ctr: 0.02, position });
    return Response.json({ rows: [row("harbour towns", "https://example.com/blog/harbour-towns/", 8), row("villa with pool", "https://example.com/villa-alba/", 12)] });
  };`);
  const r = run(["tools/blog/keywords.mjs", "gsc"], { GSC_CREDENTIALS: JSON.stringify({ client_email: "a@example.com", private_key: privateKey }) }, ["--import", join(dir, "fake.mjs")]);
  assert.equal(r.code, 0, r.out);
  const report = JSON.parse(r.stdout);
  assert.equal(report.site, "sc-domain:example.com");
  assert.deepEqual(report.queriesWithoutPost.map((q) => q.query), ["villa with pool"]);
  assert.deepEqual(report.nearPageOne.map((q) => q.query), ["harbour towns"]);
});
