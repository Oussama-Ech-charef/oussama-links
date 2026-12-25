import assert from 'node:assert/strict';
import test from 'node:test';

async function loadConfigWithPort(port) {
  const previousPort = process.env.PORT;
  if (port === undefined) delete process.env.PORT;
  else process.env.PORT = String(port);

  try {
    const config = await import(`../vite.config.mjs?port=${port ?? 'unset'}`);
    return config.default;
  } finally {
    if (previousPort === undefined) delete process.env.PORT;
    else process.env.PORT = previousPort;
  }
}

test('Vite uses the port supplied by Vercel', async () => {
  const config = await loadConfigWithPort(3417);
  assert.equal(config.server.port, 3417);
  assert.equal(config.server.strictPort, true);
});

test('Vite defaults to port 5173 without an external PORT', async () => {
  const config = await loadConfigWithPort(undefined);
  assert.equal(config.server.port, 5173);
  assert.equal(config.server.strictPort, true);
});
