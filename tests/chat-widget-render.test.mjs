import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('ChatWidget renders compact, accessible suggested question chips', async (t) => {
  const vite = await createServer({
    configFile: './vite.config.mjs',
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent'
  });
  t.after(() => vite.close());
  const { default: ChatWidget } = await vite.ssrLoadModule('/src/components/ChatWidget.jsx');
  const html = renderToStaticMarkup(React.createElement(ChatWidget));

  assert.match(html, /id="ai-toggle"[^>]*aria-label="Open AI assistant"/);
  assert.match(html, /Oussama AI/);
  assert.match(html, /Assistant/);
  assert.match(html, /Ready to help/);
  assert.match(html, /Suggested questions/);
  assert.match(html, /<time class="chat-timestamp/);
  assert.match(html, /chat-msg-avatar/);
  assert.match(html, /<textarea[^>]+dir="auto"/);
  assert.match(html, /<textarea[^>]+enterKeyHint="send"/i);
  assert.match(html, /aria-label="Send message"[^>]*title="Send message"/);
  assert.match(html, /aria-label="Clear chat"[^>]*title="Clear chat"[^>]*disabled=""/);
  assert.match(html, /min-h-\[40px\]/);
  assert.match(html, /w-fit max-w-full/);
  assert.match(html, /aria-label="What&#x27;s your tech stack\?"/);
  assert.match(html, /How can I contact you\?/);
  assert.doesNotMatch(html, /chat-option-arrow|chat-suggestions grid/);
  assert.match(html, /chat-launcher-online/);
  assert.match(html, /aria-expanded="false" aria-controls="chat-privacy-details"/);
  assert.match(html, /Powered by Google Gemini/);
  assert.match(html, /Messages are processed by Google Gemini and may be used to improve its products on the free tier\./);
  assert.doesNotMatch(html, /maxLength="1200"/);
});
