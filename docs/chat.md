# The website chat (optional)

Answers visitors from facts you write in the PMS, in English and Spanish. It runs on Cloudflare Workers AI.

## Switch it on

1. `npx wrangler kv namespace create CHAT_KV` and copy the id.
2. In `wrangler.jsonc`, uncomment `ai` and `kv_namespaces`, and paste the id.
3. In `villa.config.json`, set `"chat": true`.
4. Write your facts in the PMS: Settings → Website chat. Also replace `apps/web/chat/knowledge.md`, the copy used when
   the database can't be reached.
5. Build and deploy the website.

**Emails to you (optional):** verify a domain in [Resend](https://resend.com), set `chatFrom` to an address on it, and
run `npx wrangler secret put RESEND_API_KEY`. Without it, the chat opens the visitor's own email app instead.

The chat appears after about 30 seconds on the site. Add `#chat` to an address to open it straight away.

## What keeps it in line

- Fixed rules in `apps/web/chat/worker.ts`: only the villas and the area, only your facts, never prices or availability.
- Your extra notes in the PMS can add to those rules, not replace them.
- 12 questions per conversation, 500 characters each, 8 a minute per visitor, and a daily AI budget and email limit.
- Only your own website may call it.

It can still be wrong. Say so (the widget does), and test it with your own questions before going live.

## Click counts (optional)

Uncomment `analytics_engine_datasets` in `wrangler.jsonc` to count clicks to Airbnb, emails, forms and chat, without
cookies or visitor IDs. The columns are listed in `event()` in `worker.ts`.
