# Blog strategy

**Goal:** more direct bookings, through people who find the site while planning a trip to your area.

**How:** an AI agent researches, writes, checks and refreshes the blog on a schedule, using free tools only. Files it
works from:

| File | Purpose |
|---|---|
| [strategy.md](strategy.md) | This page: who you write for, what you target, the rules |
| [backlog.md](backlog.md) | Ranked list of topics to write next, and their status |
| [villa-facts.md](villa-facts.md) | The only facts the agent may state about the villas and distances |
| [voice.md](voice.md) | Tone, structure, links, images, front matter |
| [runbook.md](runbook.md) | Step-by-step instructions for each publish and refresh run |
| [setup.md](setup.md) | One-time setup (you) |
| `tools/blog/` | Keyword data, image search and the post checker |

## Who publishes

**Owner approves.** The agent opens a pull request, and a person reads and merges it.

Change this line to **Automatic** and the agent merges its own posts once every check passes. Read a few of its posts
first: you are responsible for what your site says.

## Who we write for (edit this)

1. **Families and groups of friends** (6–10 people) planning a summer week, in English and Spanish.
2. **Couples looking for quiet months**, October to April, in English.
3. **Weekenders from nearby cities**, in Spanish.

## Where you can win

Broad searches ("villas in Spain") belong to Airbnb, Booking and the big tour operators. Target **local, specific
searches** where an honest local post can reach page one:

- **The area:** weather by month, best beaches, where to stay.
- **Towns:** what to do in each one nearby.
- **Day trips** from your villas.
- **Getting there:** which airport, buses, car hire.
- **Stays (closest to a booking):** large groups, private pool, celebrations.

**Avoid** (add your own): place names shared with somewhere else, property for sale, and neighbouring regions with
bigger competitors.

## Keyword research (free sources only)

Each run, in this order:

1. **Google Search Console API**: queries the site already appears for. Watch for:
   - pages in positions 5–20 (refresh candidates)
   - queries with no matching post (new topics)
   - high impressions with low CTR (rewrite the title)
2. **Bing Webmaster Tools keyword API**: monthly search volume estimates. Use them to rank
   keywords against each other, not as absolute numbers.
3. **Google autocomplete**, in English (gl=gb) and Spanish (gl=es), plus "People also ask":
   phrasing and FAQ questions.
4. **Google Trends** (as a hint only): seasonality.
5. **Look at the live results** for the keyword. If page 1 is only OTAs, big publishers and tour
   operators, skip it or narrow it down.

**Score** = demand (1–3) × chance of ranking (1–3) × how close it is to a booking (1–3). Ties go
to the topic that's in season next (publish 6–10 weeks before the season).

## Cadence and limits

- **2 new topics a month**, each written in English and Spanish (4 posts a month).
- **1 refresh run a month**: improve existing posts using Search Console data.
- At most 2 new topics a month and 30 in a year. Google penalises scaled, low-value AI content;
  being useful matters more than publishing a lot.
- One target keyword per post. Before writing, check that no existing post already targets it. If
  one does, improve that post instead.

## Quality gates (all must pass before merge)

1. `pnpm --filter @open-villa/web build` succeeds (this validates the content schema and images).
2. Every fact about the villas or distances matches `villa-facts.md`.
3. Every other fact (opening hours, prices, rules) was checked on an official or recent source
   during the run, and the source is listed in the PR description.
4. A second agent reviews the draft for accuracy, tone (`voice.md`) and anything misleading.
5. Title ≤ 60 characters, description 140–160 characters, 900–1,600 words, FAQ present, 2–4 links
   to other pages on the site, all links work.
6. Images are licensed and credited; no AI images of real places.

## Publishing

The agent opens a PR from a `blog/<slug>` branch, with the keyword, sources and checks in the
description. Who merges it is set under
**Who publishes** above. Once merged, deploy the site (or connect the repository to Cloudflare so `main` deploys itself).
Removing a post means reverting its PR.

## Refresh run (monthly)

- **Positions 5–20:** expand the post, answer more related questions, add links from other posts,
  and set `updatedDate`.
- **High impressions, CTR under 1.5%:** rewrite the title and description.
- **Outdated facts** (prices, opening hours, events): fix them.
- **No impressions after 6 months:** improve the post once. If it still gets none, merge it into a
  related post and add a 301 in `apps/web/public/_redirects`.
- Add the month's results to `backlog.md` under "Results".

## Measuring

Search Console: clicks, impressions and average position for `/blog/` and `/es/blog/`, month on
month. Bookings that mention the website (from the contact form and PMS) are the real goal.
Expect 3–6 months before results show.
