# Contributing

Fixes, translations and adaptations to other countries are all welcome. For anything big, open an issue first so we can
agree on the shape.

- Run `pnpm build`, `pnpm test`, `pnpm blog:check`, and for database changes `supabase db reset && pnpm test:db`.
- Database changes are new files in `supabase/migrations/`. Don't edit old ones.
- Every new table needs row-level security, and every log needs a rule that deletes old rows.
- Interface text goes in every language: ES, FR and EN in the PMS, EN and ES on the website.
- Never include real guest data, in code, tests or screenshots.
