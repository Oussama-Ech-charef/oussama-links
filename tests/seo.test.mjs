import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('index includes canonical and social metadata', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<title>Oussama Ech-charef \| Web Developer &amp; Software Developer<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]*Tangier[^"]*"[\s]\/?>/);
  assert.match(html, /<meta name="google-site-verification" content="NAZOgS-qmB1WCKDeZHkxc0b3sgE4Q-j2qQYiIWclHQo" \/>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/oussama-links\.vercel\.app\/" \/?>/);
  assert.match(html, /<meta property="og:type" content="website" \/?>/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image" \/?>/);
  assert.match(html, /<script type="application\/ld\+json">/);
  assert.match(html, /"@type": "Person"/);
  const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(jsonLd);
  const schema = JSON.parse(jsonLd[1]);
  assert.equal(schema['@graph'][1].name, 'Oussama Ech-charef | Web Developer & Software Developer');
  assert.match(html, /<noscript>/);
});

test('crawl assets identify the canonical site', async () => {
  const [robots, sitemap] = await Promise.all([
    readFile(new URL('../public/robots.txt', import.meta.url), 'utf8'),
    readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
  ]);
  assert.match(robots, /Sitemap: https:\/\/oussama-links\.vercel\.app\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/oussama-links\.vercel\.app\/<\/loc>/);
});
