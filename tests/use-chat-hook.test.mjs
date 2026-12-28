import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('real chat hook Stop aborts fetch without submitting again, restores draft, and permits immediate Send', async (t) => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  const originalGlobals = {
    window: globalThis.window,
    document: globalThis.document,
    navigator: Object.getOwnPropertyDescriptor(globalThis, 'navigator'),
    HTMLElement: globalThis.HTMLElement,
    Node: globalThis.Node,
    actEnvironment: globalThis.IS_REACT_ACT_ENVIRONMENT
  };
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator });
  globalThis.HTMLElement = dom.window.HTMLElement;
  globalThis.Node = dom.window.Node;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = (_url, { signal }) => {
    requests.push(signal);
    if (requests.length === 2) return Promise.resolve({
      ok: true,
      status: 200,
      async json() { return { reply: 'Fresh reply' }; }
    });
    return new Promise((_resolve, reject) => {
      const abort = () => {
        const error = new Error('The operation was aborted');
        error.name = 'AbortError';
        reject(error);
      };
      if (signal.aborted) abort();
      else signal.addEventListener('abort', abort, { once: true });
    });
  };

  const vite = await createServer({
    configFile: './vite.config.mjs',
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent'
  });
  const { default: ChatWidget } = await vite.ssrLoadModule('/src/components/ChatWidget.jsx');
  const { createRoot } = await import('react-dom/client');
  const root = createRoot(document.getElementById('root'));
  const act = async (callback) => React.act(async () => { await callback(); });
  const fillInput = async (value) => act(async () => {
    const input = document.querySelector('#chat-input');
    Object.getOwnPropertyDescriptor(dom.window.HTMLTextAreaElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  });

  t.after(async () => {
    await act(async () => root.unmount());
    await vite.close();
    globalThis.fetch = originalFetch;
    dom.window.close();
    globalThis.window = originalGlobals.window;
    globalThis.document = originalGlobals.document;
    if (originalGlobals.navigator) Object.defineProperty(globalThis, 'navigator', originalGlobals.navigator);
    else delete globalThis.navigator;
    globalThis.HTMLElement = originalGlobals.HTMLElement;
    globalThis.Node = originalGlobals.Node;
    globalThis.IS_REACT_ACT_ENVIRONMENT = originalGlobals.actEnvironment;
  });

  await act(async () => root.render(React.createElement(React.StrictMode, null,
    React.createElement(ChatWidget, { initialOpen: true }))));
  await fillInput('First question');
  await act(async () => document.querySelector('#chat-send').click());
  assert.equal(requests.length, 1);
  assert.equal(document.querySelector('#chat-stop') !== null, true);

  const stopButton = document.querySelector('#chat-stop');
  let stopClickEvent;
  stopButton.addEventListener('click', (event) => { stopClickEvent = event; }, { capture: true, once: true });
  await act(async () => stopButton.click());
  assert.equal(stopClickEvent.defaultPrevented, true);
  assert.equal(requests.length, 1); // Stop must not fall through to the replacement Send submit button.
  assert.equal(requests[0].aborted, true);
  assert.equal(document.querySelector('#chat-stop'), null);
  assert.notEqual(document.querySelector('#chat-send'), null);
  assert.equal(document.querySelector('#chat-input').value, 'First question');
  assert.equal(document.querySelectorAll('.user-msg').length, 0);
  assert.equal(document.querySelector('.chat-messages').getAttribute('aria-busy'), 'false');
  assert.equal(document.querySelector('.chat-status'), null);

  await fillInput('Immediate follow-up');
  await act(async () => document.querySelector('#chat-send').click());
  assert.equal(requests.length, 2);
  assert.equal(document.querySelector('.chat-messages').getAttribute('aria-busy'), 'false');
  assert.equal(Array.from(document.querySelectorAll('.chat-markdown')).at(-1).textContent, 'Fresh reply');
});
