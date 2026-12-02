# Claude for Open Source — application draft

Form: https://claude.com/contact-sales/claude-for-oss
Everything below is true as written. Don't add numbers you don't have — they are checked against GitHub.

## Fields

**First name / Last name:** your real name

**Email:** the email on your Claude account

**Select repo on GitHub:** `sitemap-to-llmstxt` (push it first, see the checklist below)

**Tell us about the project's reach and impact:**

> sitemap-to-llmstxt is a new, zero-dependency CLI and library that generates an llms.txt file for any website from its sitemap in one command. It is early: it does not yet have meaningful downloads or dependents, and I'm applying under "apply anyway" rather than claiming the listed thresholds.
>
> The gap it fills: llms.txt is becoming the standard way for sites to tell AI assistants and AI search engines what they contain, but most small business sites (clinics, local services, small shops) never get one because writing it by hand is tedious and the existing tools are aimed at developers with docs sites. I build websites and do SEO/GEO work for small businesses, and I wrote this so any site with a sitemap can get a correct llms.txt in seconds. It is MIT-licensed, tested, and has open good-first-issues for contributors.

**How will you use the subscription for your project?**

> To grow the tool from a prototype into something site owners and SEO agencies rely on: add llms-full.txt output, robots.txt-aware crawling, include/exclude filters, a GitHub Action and a hosted "paste your URL" web version, plus better tests and docs. I'll also use Claude Code to review incoming pull requests and triage issues so new contributors get fast responses.

**Other info:**

> I'm a solo developer building websites and AI-search tooling for small businesses. Happy to share progress updates during the program.

## Before you submit (checklist)

1. Push the repo to GitHub (public):
   `gh repo create sitemap-to-llmstxt --public --source . --push`
2. Optional but helps: publish to npm so `npx` works: `npm publish`
3. Use it on 2–3 of your client sites and link those `llms.txt` files in "Other info" (only if the clients agree).
4. Then fill the form and submit.

## Honest expectation

The project is new, so approval is unlikely today. Your odds go up a lot after a few months of real use: downloads, outside contributors, or 100+ merged pull requests to other people's repos. Apply again then with the real numbers.
