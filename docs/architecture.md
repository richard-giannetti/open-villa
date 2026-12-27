# How it fits together

```
 Visitor ──► apps/web (Astro, static pages)  ──► Supabase: quote(), request_booking()
                 │  /api/*                        ▲            ▲
                 ▼                                │            │ iCal, both ways
             Cloudflare Worker (AI chat) ─────────┘ facts      └──► Airbnb
                                                  ▲
 Owner, team ──► apps/pms (React) ────────────────┘
 Guest ────────► /c/<token> check-in, /q/<token> quote
```

- **One price, one calendar.** The website and the PMS both ask the database function `quote()`, so they can't disagree.
  A database constraint refuses overlapping bookings, whatever creates them.
- **The database enforces access.** Every table has row-level security. A visitor can only run a few functions: get a
  price, send a request, open a check-in or quote with its secret link, and read the chat's facts.
- **The chat knows what the owners write in the PMS.** The Worker reads those facts (at most every 10 minutes per
  location), adds fixed rules, and asks an open model on Workers AI. If it doesn't know, it offers to email the owners.
- **Requests aren't bookings.** The website never blocks dates by itself. An owner accepts, declines or sends a quote.
- **Emails go through one queue** (`emails`), filled by triggers and a schedule, sent by the `email-send` function.
- **Made to stay on free plans.** Jobs run rarely, old logs are deleted, and the chat stops at a daily budget.

| Folder | What |
| --- | --- |
| `villa.config.json` | Your business name, addresses and public keys |
| `apps/web` | Website, chat widget, and the Worker in `chat/` |
| `apps/pms` | Back-office, guest check-in and quote pages |
| `docs/blog`, `tools/blog` | The blog engine: the agent's instructions, keyword and image tools, post checker |
| `supabase` | Migrations, functions, demo data, access tests |
