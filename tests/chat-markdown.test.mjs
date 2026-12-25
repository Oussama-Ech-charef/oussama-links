import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanEntities, formatLinkLabel, normalizeMarkdownLinks, safeHref } from '../src/utils/chatMarkdown.mjs';

test('Markdown cleanup handles escaped markers and common escaped entities as text', () => {
  assert.equal(cleanEntities('\\*\\*React\\*\\*&#x20;&amp; &#32;'), '**React** &  ');
  assert.equal(cleanEntities('&lt;script&gt;alert(1)&lt;/script&gt;'), '<script>alert(1)</script>');
});

test('links allow HTTPS and valid mailto URLs only', () => {
  assert.equal(safeHref('https://example.com/path'), 'https://example.com/path');
  assert.equal(safeHref('http://example.com/path'), 'http://example.com/path');
  assert.equal(safeHref('mailto:hello@example.com'), 'mailto:hello@example.com');
  assert.equal(safeHref('tel:+212 678-831471'), 'tel:+212678831471');
  assert.equal(safeHref('tel:not-a-phone'), null);
  assert.equal(safeHref('javascript:alert(1)'), null);
  assert.equal(safeHref('vbscript:msgbox(1)'), null);
  assert.equal(safeHref('java&#x20;script:alert(1)'), null);
  assert.equal(safeHref('DATA:text/html,hello'), null);
  assert.equal(safeHref('https://user:password@example.com'), null);
  assert.equal(safeHref('mailto:not-an-email'), null);
});

test('formatLinkLabel maps known domains to short labels and unknown domains to hostname', () => {
  assert.equal(formatLinkLabel('https://portfolio-v1-five-pi.vercel.app/'), 'Portfolio');
  assert.equal(formatLinkLabel('https://github.com/Oussama-Ech-charef'), 'GitHub');
  assert.equal(formatLinkLabel('https://www.linkedin.com/in/oussamaech-charef'), 'LinkedIn');
  assert.equal(formatLinkLabel('https://wa.me/212678831471'), 'WhatsApp');
  assert.equal(formatLinkLabel('https://www.example.com/docs/guide'), 'example.com');
  assert.equal(formatLinkLabel('https://docs.python.org/3/'), 'docs.python.org');
});

test('normalizeMarkdownLinks avoids repeating labels like GitHub: GitHub', () => {
  assert.equal(
    normalizeMarkdownLinks('- GitHub: https://github.com/Oussama-Ech-charef'),
    '- [GitHub](https://github.com/Oussama-Ech-charef)'
  );
  assert.equal(
    normalizeMarkdownLinks('**LinkedIn:** https://linkedin.com/in/oussamaech-charef'),
    '[LinkedIn](https://linkedin.com/in/oussamaech-charef)'
  );
  assert.equal(
    normalizeMarkdownLinks('Portfolio: [Portfolio](https://portfolio-v1-five-pi.vercel.app/)'),
    '[Portfolio](https://portfolio-v1-five-pi.vercel.app/)'
  );
});
