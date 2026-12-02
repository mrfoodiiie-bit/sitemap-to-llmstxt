# sitemap-to-llmstxt

Generate an [`llms.txt`](https://llmstxt.org) file for any website from its sitemap, in one command. Zero dependencies.

`llms.txt` is a small Markdown file at the root of a site that tells AI assistants and AI search engines (ChatGPT, Claude, Perplexity, Gemini) what the site is and which pages matter. Most sites don't have one because writing it by hand is tedious. This tool reads `sitemap.xml`, fetches each page's title and meta description, and writes the file for you.

## Usage

```bash
npx sitemap-to-llmstxt https://example.com -o llms.txt
```

Then upload `llms.txt` to the root of your site (`https://example.com/llms.txt`).

| Option | Default | What it does |
| --- | --- | --- |
| `-s, --sitemap <url>` | `<site>/sitemap.xml` | Custom sitemap URL (sitemap indexes are followed) |
| `-o, --out <file>` | stdout | Write to a file |
| `-l, --limit <n>` | `200` | Max pages to fetch |
| `-c, --concurrency <n>` | `5` | Parallel requests |
| `--name <text>` | `og:site_name` or home title | Heading for the file |

## Output

```markdown
# Acme

> We make things.

## Pages

- [Home](https://acme.com/): Start here
- [About](https://acme.com/about)

## Blog

- [Post 1](https://acme.com/blog/post-1): Our first post
```

Pages are grouped by their first URL segment when that segment has two or more pages; everything else goes under **Pages**.

## As a library

```js
import { parseSitemap, extractMeta, buildLlmsTxt } from 'sitemap-to-llmstxt';
```

## Develop

```bash
npm test
```

Requires Node 18+. Contributions welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT
