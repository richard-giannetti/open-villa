# open-villa

A website and a management system for small holiday rentals, sharing one database. For owners with a villa or two who
want direct bookings and less admin.

| The website guests see | The PMS you run it from |
| --- | --- |
| ![Website](docs/images/website.png) | ![PMS](docs/images/pms.png) |

## Why I built it

My family rents out holiday villas in Spain. Behind the nice photos was a lot of admin: guest check-ins, calendars,
cleaning, and the same questions by email. I wanted a website and a management system that work as one, so that work
mostly takes care of itself.

I'm a product person: I decided what to build and what to leave out, and Claude Code wrote most of the code. This is a
generic version, shared so other small owners can use it and improve it. The villas, people and places in this
repository are made up.

## What changed for us

| | So far |
| --- | --- |
| Admin work | **About 10 hours saved a week** |
| Email enquiries | **+20%** |
| Visits to our Airbnb page | **+10%** in a month |
| Booking rate | **+5%** (relative) |

These are early numbers from one small business, and I can't say how much of the growth comes from the software.

## What you get

**Website** (English and Spanish): villa pages, blog, things to do, live prices and direct booking requests, and an
optional AI chat that answers only from facts you write yourself.

**Blog engine:** instructions and tools for an AI agent that finds what travellers search for, writes separate English
and Spanish posts, checks every fact against your fact sheet or a source, and refreshes older posts each month. You
approve each post, or let it publish by itself. Bring your own agent, such as Claude Code.

**PMS** (Spanish, French, English; works on phones):

- Calendar that refuses double bookings, with two-way Airbnb calendar sync
- Rates, seasons, promo codes, and quotes guests accept online
- Online check-in with passport scan and signature
- Cleaning, maintenance, team schedule and hours
- Guest messages, income and expenses, invoices
- The chat's facts and limits

**The tie-in:** a visitor asks the chat about the pool, checks dates, and sends a request. It lands on your Today
screen; accept it and the dates close, the cleaning is scheduled, and the guest's check-in
link goes into your next message. Change a price or a
fact in the PMS and the website follows.

## Try it

```bash
pnpm install
supabase start     # needs Docker and the Supabase CLI
pnpm web           # http://localhost:4321
pnpm pms           # http://localhost:4874, owner@example.com / open-villa-demo
```

[Setup guide](docs/setup.md) · [How it fits together](docs/architecture.md) · [What the PMS does](docs/pms.md) ·
[Chat](docs/chat.md) · [Blog engine](docs/blog/setup.md) · [Spanish rules](docs/spain.md)

## What it doesn't do

- **Card payments.** Guests pay by bank transfer, or however you arrange it.
- **Send guest registrations to the Spanish authorities.** It collects the data; you submit it.
- **Sign invoices for VeriFactu.**
- **Connect to Booking.com or others.** Airbnb only, through calendar links that refresh every few hours.
- **Other countries' rules.** It's built for Spain: euros, Madrid time, Spanish check-in fields.

You are responsible for the law where you rent. See [SECURITY.md](SECURITY.md) for what has and hasn't been checked.

## Built with

Astro, React, Supabase and Cloudflare Workers. It's designed to fit their free plans at the scale of a couple of villas;
check their current limits for yours.

[MIT licence](LICENSE). Shared as it is, and [contributions are welcome](CONTRIBUTING.md).

The town list in `apps/pms/public/municipios.json` comes from Spain's INE. The PMS look is inspired by macOS; the project
isn't affiliated with Apple, Airbnb or anyone else named here.
