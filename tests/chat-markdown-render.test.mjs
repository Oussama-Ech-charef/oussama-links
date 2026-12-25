import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('renders GFM safely with auto direction, safe links, and LTR code', async (t) => {
  const vite = await createServer({
    configFile: './vite.config.mjs',
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent'
  });
  t.after(() => vite.close());
  const { default: ChatMarkdown } = await vite.ssrLoadModule('/src/components/ChatMarkdown.jsx');
  const html = renderToStaticMarkup(React.createElement(ChatMarkdown, {
    source: '# React\n\nFirst line\nSecond line\n\n**GitHub:** [My GitHub](https://github.com/Oussama-Ech-charef)\n\n- One\n- Two\n\n> Quote\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n`inline`\n\n```js\nconst x = 1;\n```\n\n[unsafe](javascript:alert(1))\n\n<script>alert(1)</script>'
  }));

  assert.match(html, /<h1 dir="auto">React<\/h1>/);
  assert.match(html, /<br\/>/);
  assert.match(html, /<strong>GitHub:<\/strong>/);
  assert.match(html, /href="https:\/\/github\.com\/Oussama-Ech-charef" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /<ul dir="auto">/);
  assert.match(html, /<blockquote dir="auto">/);
  assert.match(html, /<table dir="auto">/);
  assert.match(html, /<code dir="ltr">inline<\/code>/);
  assert.match(html, /<pre dir="ltr"><code dir="ltr"/);
  assert.doesNotMatch(html, /href="javascript:/);
  assert.doesNotMatch(html, /<script/);
});

test('renders short clickable labels for raw URLs with real URL in href and title', async (t) => {
  const vite = await createServer({
    configFile: './vite.config.mjs',
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent'
  });
  t.after(() => vite.close());
  const { default: ChatMarkdown } = await vite.ssrLoadModule('/src/components/ChatMarkdown.jsx');
  const html = renderToStaticMarkup(React.createElement(ChatMarkdown, {
    source: [
      '- **Portfolio:** https://portfolio-v1-five-pi.vercel.app/',
      '- GitHub: https://github.com/Oussama-Ech-charef',
      '- https://linkedin.com/in/oussamaech-charef',
      '- WhatsApp: https://wa.me/212678831471',
      '- https://www.example.com/some/long/path'
    ].join('\n')
  }));

  assert.match(html, /href="https:\/\/portfolio-v1-five-pi\.vercel\.app\/"[^>]*title="https:\/\/portfolio-v1-five-pi\.vercel\.app\/"[^>]*>Portfolio<\/a>/);
  assert.match(html, /href="https:\/\/github\.com\/Oussama-Ech-charef"[^>]*title="https:\/\/github\.com\/Oussama-Ech-charef"[^>]*>GitHub<\/a>/);
  assert.match(html, /href="https:\/\/linkedin\.com\/in\/oussamaech-charef"[^>]*title="https:\/\/linkedin\.com\/in\/oussamaech-charef"[^>]*>LinkedIn<\/a>/);
  assert.match(html, /href="https:\/\/wa\.me\/212678831471"[^>]*title="https:\/\/wa\.me\/212678831471"[^>]*>WhatsApp<\/a>/);
  assert.match(html, /href="https:\/\/www\.example\.com\/some\/long\/path"[^>]*title="https:\/\/www\.example\.com\/some\/long\/path"[^>]*>example\.com<\/a>/);
  assert.doesNotMatch(html, /Portfolio:.*Portfolio/);
  assert.doesNotMatch(html, /GitHub:.*GitHub/);
});
