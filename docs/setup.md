# Setup

## 1. Try it on your computer

You need [Node](https://nodejs.org) 24, [pnpm](https://pnpm.io), Docker and the
[Supabase CLI](https://supabase.com/docs/guides/local-development).

```bash
pnpm install
supabase start          # database, logins and demo data
pnpm web                # website: http://localhost:4321
pnpm pms                # PMS: http://localhost:4874 (in a second terminal)
```

Sign in to the PMS with `owner@example.com`, `manager@example.com` or `cleaner@example.com`, password
`open-villa-demo`. Ask for dates on a villa page, and the request shows up on the PMS's Today screen.

## 2. Make it yours

| What | Where |
| --- | --- |
| Name, email, web addresses, hosts | `villa.config.json` |
| Villas: text, facts, pictures | `apps/web/src/data/villas.ts` |
| Things to do, airports, reviews, partners | the other files in `apps/web/src/data/` |
| Pictures and logo | `apps/web/src/assets/`, `apps/web/public/favicon.png`, `apps/pms/public/` |
| Colours and fonts | top of `apps/web/src/styles/global.css` |
| Blog | `apps/web/src/content/blog/` |

A villa's `slug` must be the same on the website and in the PMS. Set `"demo": false` when the made-up content is gone:
until then the site shows a banner and stays out of search engines.

`villa.config.json` is public. Never put a secret in it: the Supabase **publishable** key belongs there, the secret key
never does.

## 3. Database (Supabase)

1. Create a project, in a region near your guests.
2. `supabase link`, then `supabase db push`. Don't add `--include-seed`: the demo data is for local use and refuses to load.
3. **Turn off sign-ups:** Authentication → Sign In / Providers → "Allow new users to sign up" off.
4. Create your own login under Authentication → Users, then make it the owner in the SQL editor:
   ```sql
   insert into public.profiles (id, full_name, role, language)
   select id, 'Your name', 'owner', 'en' from auth.users where email = 'you@your-domain.com';
   ```
5. `supabase functions deploy`
6. Tell the scheduled jobs where the project is, in the SQL editor:
   ```sql
   select vault.create_secret('https://YOUR-PROJECT.supabase.co', 'project_url');
   ```
7. Put the project's address and publishable key in `villa.config.json`.

Everyone else's login is created in the PMS, under Team.

## 4. Put it online (Cloudflare)

```bash
pnpm build
npx wrangler deploy                    # website
cd apps/pms && npx wrangler deploy     # PMS
```

Rename the two Workers in `wrangler.jsonc` and `apps/pms/wrangler.jsonc` first, and add your domains in Cloudflare.
Then sign in to the PMS, add your villas (Settings → Villas and rooms), set prices (Rates) and switch on direct booking.

## 5. Optional parts

- **Website chat:** [chat.md](chat.md)
- **Blog engine:** [blog/setup.md](blog/setup.md)
- **Airbnb calendars:** PMS → Settings → Airbnb sync, one link each way. Airbnb refreshes every few hours, so leave a
  margin on last-minute direct bookings. To send visitors to your listing too, set `airbnbId` in `villas.ts`.
- **Automatic emails:** verify a domain in Resend, then
  `supabase secrets set RESEND_API_KEY=... PMS_URL=https://pms.your-domain.com SITE_URL=https://your-domain.com`.
  Then set the sender and switch emails on in PMS → Settings → Automatic emails.
- **Contact form:** a free [Web3Forms](https://web3forms.com) key in `contactFormKey`.

## Before you take real guests

- Turn on two-step login for owners and managers (PMS → Settings).
- Set up database backups. The free Supabase plan doesn't include them, and pauses a project after a week without use.
- Write a privacy notice: you will hold guests' identity documents' details.
- Read [spain.md](spain.md), or adapt it to your country.
