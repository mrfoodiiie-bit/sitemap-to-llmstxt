import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSitemap, extractMeta, buildLlmsTxt } from '../src/core.js';

test('parseSitemap reads urlset', () => {
  const xml = `<urlset><url><loc>https://a.com/</loc></url><url><loc> https://a.com/blog/x?a=1&amp;b=2 </loc></url></urlset>`;
  assert.deepEqual(parseSitemap(xml), { urls: ['https://a.com/', 'https://a.com/blog/x?a=1&b=2'], sitemaps: [] });
});

test('parseSitemap reads sitemap index', () => {
  const xml = `<sitemapindex><sitemap><loc><![CDATA[https://a.com/s1.xml]]></loc></sitemap></sitemapindex>`;
  assert.deepEqual(parseSitemap(xml), { urls: [], sitemaps: ['https://a.com/s1.xml'] });
});

test('extractMeta prefers og:title and falls back to og:description', () => {
  const html = `<title>Plain</title><meta content="OG Title" property="og:title"><meta property='og:description' content='Hi &amp; bye'>`;
  assert.deepEqual(extractMeta(html), { title: 'OG Title', description: 'Hi & bye', siteName: '' });
});

test('extractMeta handles missing tags', () => {
  assert.deepEqual(extractMeta('<p>none</p>'), { title: '', description: '', siteName: '' });
});

test('extractMeta decodes numeric entities and reads og:site_name', () => {
  const html = `<title>It&#x27;s &#8212; ok</title><meta property="og:site_name" content="Acme">`;
  assert.deepEqual(extractMeta(html), { title: "It's \u2014 ok", description: '', siteName: 'Acme' });
});

test('buildLlmsTxt groups by first path segment', () => {
  const txt = buildLlmsTxt({
    name: 'Acme',
    summary: 'We make things.',
    pages: [
      { url: 'https://a.com/', title: 'Home', description: 'Start' },
      { url: 'https://a.com/blog/post-1', title: 'Post 1', description: '' },
      { url: 'https://a.com/blog/post-2', title: 'Post 2', description: '' },
      { url: 'https://a.com/about', title: 'About', description: '' },
      { url: 'https://a.com/case-studies/x', title: '', description: 'X' },
    ],
  });
  assert.equal(
    txt,
    `# Acme\n\n> We make things.\n\n## Pages\n\n- [Home](https://a.com/): Start\n- [About](https://a.com/about)\n- [https://a.com/case-studies/x](https://a.com/case-studies/x): X\n\n## Blog\n\n- [Post 1](https://a.com/blog/post-1)\n- [Post 2](https://a.com/blog/post-2)\n`,
  );
});
