// Pure helpers: no network, easy to test.

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/\s+/g, ' ')
    .trim();

/** Returns { urls, sitemaps } from a sitemap or sitemap index XML string. */
export function parseSitemap(xml) {
  const locs = [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map((m) => decode(m[1]));
  return /<sitemapindex[\s>]/i.test(xml) ? { urls: [], sitemaps: locs } : { urls: locs, sitemaps: [] };
}

function metaContent(html, attr, name) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const key = tag.match(new RegExp(`${attr}\\s*=\\s*["']([^"']+)["']`, 'i'));
    if (key && key[1].toLowerCase() === name) {
      const c = tag.match(/content\s*=\s*(["'])([\s\S]*?)\1/i);
      if (c) return decode(c[2]);
    }
  }
  return '';
}

/** Returns { title, description } from an HTML string. */
export function extractMeta(html) {
  const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = metaContent(html, 'property', 'og:title') || (t ? decode(t[1]) : '');
  const description =
    metaContent(html, 'name', 'description') || metaContent(html, 'property', 'og:description');
  return { title, description, siteName: metaContent(html, 'property', 'og:site_name') };
}

const sectionOf = (url) => {
  const seg = new URL(url).pathname.split('/').filter(Boolean)[0];
  return seg ? seg.replace(/[-_]/g, ' ').replace(/^./, (c) => c.toUpperCase()) : 'Pages';
};

/** Builds an llms.txt string (https://llmstxt.org) grouped by first path segment. */
export function buildLlmsTxt({ name, summary, pages }) {
  const counts = new Map();
  for (const p of pages) counts.set(sectionOf(p.url), (counts.get(sectionOf(p.url)) || 0) + 1);
  const groups = new Map([['Pages', []]]);
  for (const p of pages) {
    const s = counts.get(sectionOf(p.url)) > 1 ? sectionOf(p.url) : 'Pages';
    if (!groups.has(s)) groups.set(s, []);
    groups.get(s).push(p);
  }
  let out = `# ${name}\n`;
  if (summary) out += `\n> ${summary}\n`;
  for (const [section, items] of groups) {
    if (!items.length) continue;
    out += `\n## ${section}\n\n`;
    for (const p of items) {
      out += `- [${p.title || p.url}](${p.url})${p.description ? `: ${p.description}` : ''}\n`;
    }
  }
  return out;
}
