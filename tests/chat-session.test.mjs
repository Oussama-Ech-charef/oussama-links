import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createChatSession, GREETING_CONTENT, MAX_MESSAGE_LENGTH, restoreStoppedDraft } from '../src/utils/chatSession.mjs';

const require = createRequire(import.meta.url);
const chatHandler = require('../api/chat.js');

test('stop aborts in-flight request, clears pending without error, and ignores late reply', async () => {
  let capturedSignal;
  let resolveLateReply;
  const session = createChatSession({
    chatSender: (_messages, signal) => {
      capturedSignal = signal;
      return new Promise((resolve) => {
        resolveLateReply = resolve;
      });
    }
  });

  const pendingSend = session.send('Hello');
  assert.equal(session.getState().pending, true);
  assert.equal(session.getState().messages.length, 2);
  assert.equal(capturedSignal.aborted, false);

  const { restoredDraft } = session.stop();
  assert.equal(restoredDraft, 'Hello');
  assert.equal(capturedSignal.aborted, true);
  assert.equal(session.getState().pending, false);
  assert.equal(session.getState().status, '');
  assert.equal(session.getState().messages.length, 1); // unanswered user message removed

  // Simulate a late response resolving after abort
  resolveLateReply({ reply: 'Late stale reply' });
  const result = await pendingSend;
  assert.equal(result, null);
  assert.equal(session.getState().messages.length, 1); // greeting only
  assert.equal(session.getState().messages.some((m) => m.content === 'Late stale reply'), false);

  // User can send again immediately after stop
  let secondCalls = 0;
  const session2 = createChatSession({
    chatSender: async () => {
      secondCalls += 1;
      return { reply: 'Fresh reply' };
    }
  });
  await session2.send('Follow-up');
  assert.equal(secondCalls, 1);
  assert.equal(session2.getState().messages.at(-1).content, 'Fresh reply');
});

test('restores the unanswered text only when the input is still empty', () => {
  assert.equal(restoreStoppedDraft('', 'Original question'), 'Original question');
  assert.equal(restoreStoppedDraft('New draft', 'Original question'), 'New draft');
  assert.equal(restoreStoppedDraft('   ', 'Original question'), '   ');
});

test('stop aborts the active retry attempt and leaves the session ready for another send', async () => {
  const signals = [];
  let resolvePending;
  const session = createChatSession({
    chatSender: (_messages, signal) => {
      signals.push(signal);
      if (signals.length === 1) return Promise.reject(new Error('temporary error'));
      if (signals.length === 2) return new Promise((resolve) => { resolvePending = resolve; });
      return Promise.resolve({ reply: 'New reply' });
    }
  });

  await session.send('Question');
  const retrying = session.retry();
  assert.equal(session.getState().pending, true);
  session.stop();
  resolvePending({ reply: 'Stale retry reply' });
  await retrying;
  await session.send('Next question');
  assert.equal(signals.length, 3);
  assert.equal(signals[0].aborted, false);
  assert.equal(signals[1].aborted, true);
  assert.equal(signals[2].aborted, false);
});

test('clear cancels in-flight request and ignores stale response', async () => {
  let resolveLateReply;
  let capturedSignal;
  const session = createChatSession({
    chatSender: (_messages, signal) => {
      capturedSignal = signal;
      return new Promise((resolve) => {
        resolveLateReply = resolve;
      });
    }
  });

  const pendingSend = session.send('First question');
  assert.equal(session.getState().pending, true);

  session.clear();
  assert.equal(capturedSignal.aborted, true);
  assert.equal(session.getState().pending, false);
  assert.equal(session.getState().failed, false);
  assert.equal(session.getState().messages.length, 1);
  assert.equal(session.getState().messages[0].content, GREETING_CONTENT);
  assert.equal(typeof session.getState().messages[0].createdAt, 'number');
  assert.equal(session.getState().status, '');

  resolveLateReply({ reply: 'Stale reply after clear' });
  const result = await pendingSend;
  assert.equal(result, null);
  assert.equal(session.getState().messages.length, 1);
  assert.equal(session.getState().messages[0].content, GREETING_CONTENT);
});

test('Stop after Clear is harmless and does not restore a cleared draft', () => {
  let capturedSignal;
  const session = createChatSession({
    chatSender: (_messages, signal) => {
      capturedSignal = signal;
      return new Promise(() => {});
    }
  });

  void session.send('Question to clear');
  session.clear();
  const clearedState = session.getState();
  const result = session.stop();

  assert.equal(capturedSignal.aborted, true);
  assert.deepEqual(result, { restoredDraft: '' });
  assert.equal(session.getState(), clearedState);
  assert.equal(session.getState().pending, false);
  assert.equal(session.getState().messages.length, 1);
});

test('timeout abort is reported as a timeout and clears pending', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let capturedSignal;
  const session = createChatSession({
    timeoutMs: 50,
    chatSender: (_messages, signal) => {
      capturedSignal = signal;
      return new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => {
          const error = new Error('The operation was aborted');
          error.name = 'AbortError';
          reject(error);
        }, { once: true });
      });
    }
  });

  const sending = session.send('Timed question');
  t.mock.timers.tick(50);
  await sending;
  assert.equal(capturedSignal.aborted, true);
  assert.equal(session.getState().pending, false);
  assert.equal(session.getState().failed, true);
  assert.match(session.getState().status, /took too long/i);
});

test('unmount disposal aborts silently without publishing a post-unmount state', async () => {
  let capturedSignal;
  const transitions = [];
  const session = createChatSession({
    chatSender: (_messages, signal) => {
      capturedSignal = signal;
      return new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => {
          const error = new Error('The operation was aborted');
          error.name = 'AbortError';
          reject(error);
        }, { once: true });
      });
    },
    onChange: (state) => transitions.push(state)
  });

  const sending = session.send('Unmounted question');
  const transitionCount = transitions.length;
  session.dispose();
  assert.equal(capturedSignal.aborted, true);
  await sending;
  assert.equal(transitions.length, transitionCount);
});

test('marks session failed on request error and resets to ready on success', async () => {
  let shouldFail = true;
  const session = createChatSession({
    chatSender: async () => {
      if (shouldFail) throw new Error('Network down');
      return { reply: 'Back online' };
    }
  });

  assert.equal(session.getState().failed, false);
  await session.send('Hello');
  assert.equal(session.getState().failed, true);
  assert.equal(session.getState().status, 'Network down');

  shouldFail = false;
  await session.send('Retry');
  assert.equal(session.getState().failed, false);
  assert.equal(session.getState().status, '');
});

test('rejects messages over 1,200 characters without adding to chat history', async () => {
  let called = false;
  const session = createChatSession({
    chatSender: async () => {
      called = true;
      return { reply: 'Should not happen' };
    }
  });

  const tooLong = 'a'.repeat(MAX_MESSAGE_LENGTH + 1);
  const result = await session.send(tooLong);

  assert.equal(result, null);
  assert.equal(called, false);
  assert.equal(session.getState().messages.length, 1);
  assert.match(session.getState().status, /1,200 characters/);
});

test('preserves truncated flag on cut-off assistant replies', async () => {
  const session = createChatSession({
    chatSender: async () => ({
      reply: 'Oussama Ech-charef is a **Full-Stack Web Developer',
      truncated: true
    })
  });

  await session.send('who is oussama?');
  const last = session.getState().messages.at(-1);
  assert.equal(last.role, 'model');
  assert.equal(last.truncated, true);
});

test('shows distinct error messages for timeout, quota, and unavailable, and retry resends without duplicating', async () => {
  let mode = 'timeout';
  let calls = 0;
  const session = createChatSession({
    chatSender: async () => {
      calls += 1;
      if (mode === 'timeout') {
        const err = new Error('The AI assistant took too long to answer. Please try again.');
        err.status = 504;
        err.code = 'gemini_timeout';
        throw err;
      }
      if (mode === 'quota') {
        const err = new Error('Quota exceeded');
        err.status = 429;
        err.code = 'gemini_quota';
        throw err;
      }
      if (mode === 'busy') {
        const err = new Error('Service unavailable');
        err.status = 503;
        err.code = 'gemini_busy';
        throw err;
      }
      return { reply: 'Recovered reply' };
    }
  });

  await session.send('who is oussama?');
  assert.equal(session.getState().canRetry, true);
  assert.match(session.getState().status, /took too long/i);
  assert.equal(session.getState().messages.length, 2); // greeting + 1 user message

  mode = 'quota';
  await session.retry();
  assert.equal(session.getState().canRetry, true);
  assert.match(session.getState().status, /Quota exceeded/i);
  assert.equal(session.getState().messages.length, 2); // still 1 user message (not duplicated)

  mode = 'busy';
  await session.retry();
  assert.equal(session.getState().canRetry, true);
  assert.match(session.getState().status, /Service unavailable/i);
  assert.equal(session.getState().messages.length, 2);

  mode = 'ok';
  await session.retry();
  assert.equal(calls, 4);
  assert.equal(session.getState().canRetry, false);
  assert.equal(session.getState().failed, false);
  assert.equal(session.getState().status, '');
  assert.equal(session.getState().messages.length, 3); // greeting + 1 user + 1 model
  assert.equal(session.getState().messages.at(-1).content, 'Recovered reply');
});

test('multi-turn conversation sends only { role, content } through chatApi to api/chat.js', async (t) => {
  const originalKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'mock-api-key-for-tests';
  t.after(() => {
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
  });

  const sentPayloads = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (String(url).includes('generativelanguage.googleapis.com')) {
      return {
        status: 200,
        ok: true,
        async json() {
          return {
            status: 'incomplete',
            finish_reason: 'MAX_TOKENS',
            output_text: `Reply ${sentPayloads.length}`
          };
        }
      };
    }

    const parsed = JSON.parse(options.body);
    sentPayloads.push(parsed.messages);

    const res = {
      statusCode: null,
      headers: {},
      payload: null,
      setHeader(k, v) { this.headers[k] = v; },
      status(c) { this.statusCode = c; return this; },
      json(p) { this.payload = p; return this; },
      end() { return this; }
    };
    await chatHandler({ method: 'POST', headers: {}, body: options.body }, res);
    return {
      status: res.statusCode,
      ok: res.statusCode >= 200 && res.statusCode < 300,
      async json() { return res.payload; }
    };
  });

  // Load real chatApi.js (with import.meta.env stubbed via Vite SSR)
  const { createServer } = await import('vite');
  const vite = await createServer({
    configFile: './vite.config.mjs',
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent'
  });
  t.after(() => vite.close());
  const { sendChat } = await vite.ssrLoadModule('/src/services/chatApi.js');

  const session = createChatSession({ chatSender: sendChat });
  const ok1 = await session.send('Turn 1');
  assert.equal(ok1, true);
  const ok2 = await session.send('Turn 2');
  assert.equal(ok2, true);

  assert.equal(sentPayloads.length, 2);
  assert.deepEqual(sentPayloads[1].map((m) => Object.keys(m).sort()), [
    ['content', 'role'],
    ['content', 'role'],
    ['content', 'role']
  ]);
  assert.deepEqual(sentPayloads[1], [
    { role: 'user', content: 'Turn 1' },
    { role: 'model', content: 'Reply 1' },
    { role: 'user', content: 'Turn 2' }
  ]);
});
