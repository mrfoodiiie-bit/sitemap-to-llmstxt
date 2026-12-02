#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { parseSitemap, extractMeta, buildLlmsTxt } from './core.js';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string', short: 'o' },
    sitemap: { type: 'string', short: 's' },
    limit: { type: 'string', short: 'l', default: '200' },
    concurrency: { type: 'string', short: 'c', default: '5' },
    name: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
});

if (values.help || !positionals[0]) {
  console.log(`Usage: sitemap-to-llmstxt <site-url> [options]

  -s, --sitemap <url>     Sitemap URL (default: <site>/sitemap.xml)
  -o, --out <file>        Write to file instead of stdout
  -l, --limit <n>         Max pages to fetch (default 200)
  -c, --concurrency <n>   Parallel requests (default 5)
      --name <text>       Site name for the heading (default: home page title)`);
  process.exit(values.help ? 0 : 1);
}

const site = new URL(positionals[0]);
const limit = Number(values.limit);
const get = async (url) => {
  const res = await fetch(url, { headers: { 'user-agent': 'sitemap-to-llmstxt' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
};

async function collectUrls(sitemapUrl, seen = new Set()) {
  if (seen.has(sitemapUrl)) return [];
  seen.add(sitemapUrl);
  const { urls, sitemaps } = parseSitemap(await get(sitemapUrl));
  for (const sm of sitemaps) {
    if (urls.length >= limit) break;
    urls.push(...(await collectUrls(sm, seen)));
  }
  return urls;
}

const urls = [...new Set(await collectUrls(values.sitemap || new URL('/sitemap.xml', site).href))].slice(0, limit);
const pages = new Array(urls.length);
let next = 0;
await Promise.all(
  Array.from({ length: Number(values.concurrency) }, async () => {
    while (next < urls.length) {
      const i = next++;
      try {
        pages[i] = { url: urls[i], ...extractMeta(await get(urls[i])) };
      } catch (e) {
        console.error(`skip: ${e.message}`);
        pages[i] = { url: urls[i], title: '', description: '' };
      }
    }
  }),
);

const home = pages.find((p) => new URL(p.url).pathname === '/');
const homeMeta = home || { url: site.href, ...extractMeta(await get(site.href).catch(() => '')) };
const txt = buildLlmsTxt({
  name: values.name || homeMeta.siteName || homeMeta.title || site.hostname,
  summary: homeMeta.description,
  pages,
});

if (values.out) {
  await writeFile(values.out, txt);
  console.error(`Wrote ${pages.length} pages to ${values.out}`);
} else process.stdout.write(txt);
