import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Vite HTML shell mounts the React entry', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<div\s+id=["']root["']\s*>/i);
  assert.match(html, /<script[^>]+type=["']module["'][^>]*src=["']\/src\/main\.jsx["']/i);
});
