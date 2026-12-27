# Setting up the blog engine

You need an AI agent that can read files, run commands, search the web and open pull requests. The guides were written
for [Claude Code](https://claude.com/claude-code), which needs a paid plan or API credit. The data sources are free.

## 1. Make it yours

1. Finish the [main setup](../setup.md): your villas, your `siteUrl`, and `"demo": false`.
2. Fill in [villa-facts.md](villa-facts.md). The agent may not claim anything about your villas that isn't there.
3. Edit "Who we write for" and "Who publishes" in [strategy.md](strategy.md).
4. Delete the sample posts and the made-up rows in [backlog.md](backlog.md).
5. Set `blogRulesFrom` in `villa.config.json` to today. Posts from that date must pass every rule; older ones only get
   warnings.

## 2. Keys (optional, free)

Without them the agent still has Google autocomplete and web search.

**Google Search Console**, for how people already find you:

1. In [Google Cloud](https://console.cloud.google.com/), create a project, open **APIs & Services → Library** and enable
   the **Google Search Console API**.
2. **IAM & Admin → Service accounts → Create service account**, with no roles. Open it, then **Keys → Add key → JSON**.
3. In [Search Console](https://search.google.com/search-console), **Settings → Users and permissions → Add user**: the
   service account's email, **Restricted** (read-only).

**Bing Webmaster Tools**, for search volumes: import your site at [bing.com/webmasters](https://www.bing.com/webmasters),
then **Settings → API access → API Key**.

Put them in a `.env` file at the root. Git ignores it. Never commit a key.

```
GSC_CREDENTIALS=<the whole JSON file, on one line>
GSC_SITE=sc-domain:your-domain.com
BING_API_KEY=<the Bing key>
```

If your Search Console property is the URL kind, use `GSC_SITE=https://your-domain.com/`. To check it works:

```bash
node --env-file=.env tools/blog/keywords.mjs gsc
```

## 3. Run it

Ask the agent, from the root of the project:

> Read docs/blog/runbook.md and do a **publish** run.

Read the pull request it opens, correct it, and add what you learned to `voice.md` or `villa-facts.md`. When you're
happy with the results, schedule the same prompt twice a month, and once a month with **refresh** instead of publish.
