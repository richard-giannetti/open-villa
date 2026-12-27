# Security

This handles guests' personal data, so please report problems privately: use **Report a vulnerability** in this
repository's Security tab, not a public issue.

## How access works

- Row-level security on every table; `pnpm test:db` checks what visitors and staff can and can't reach.
- Staff logins get stays without amounts, notes or guest details.
- Two-step login is enforced by the database once a login has it on.
- The scanned passport or ID picture never leaves the guest's browser.
- Secrets live in Supabase and Cloudflare, never in this repository.

## Known limits

- Check-in and quote links work for anyone who has them. An accepted quote shows your bank details, and its link
  doesn't expire.
- The booking form is limited per email address, not per visitor. Put a bot check in front of it if you get spam.
- The PMS keeps a copy of recent data on the device for offline use, until sign-out.
- The project hasn't had an independent security audit.
