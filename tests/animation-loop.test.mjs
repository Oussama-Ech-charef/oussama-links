import assert from 'node:assert/strict';
import test from 'node:test';
import { createAnimationLoop } from '../src/utils/animationLoop.mjs';

function createFrameQueue() {
  let nextId = 1;
  const callbacks = new Map();
  return {
    callbacks,
    requestAnimationFrame(callback) {
      const id = nextId++;
      callbacks.set(id, callback);
      return id;
    },
    cancelAnimationFrame(id) {
      callbacks.delete(id);
    },
    runNext() {
      const entry = callbacks.entries().next().value;
      if (!entry) return false;
      const [id, callback] = entry;
      callbacks.delete(id);
      callback();
      return true;
    }
  };
}

test('animation loop schedules one successor and stop cancels it', () => {
  const queue = createFrameQueue();
  let draws = 0;
  const loop = createAnimationLoop({
    draw: () => { draws += 1; },
    shouldRun: () => true,
    requestAnimationFrame: queue.requestAnimationFrame,
    cancelAnimationFrame: queue.cancelAnimationFrame
  });

  loop.start();
  loop.start();
  assert.equal(queue.callbacks.size, 1);
  assert.equal(queue.runNext(), true);
  assert.equal(draws, 1);
  assert.equal(queue.callbacks.size, 1);

  loop.stop();
  assert.equal(queue.callbacks.size, 0);
  assert.equal(queue.runNext(), false);
});

test('animation loop can resume after its run condition becomes true', () => {
  const queue = createFrameQueue();
  let active = false;
  let draws = 0;
  const loop = createAnimationLoop({
    draw: () => { draws += 1; },
    shouldRun: () => active,
    requestAnimationFrame: queue.requestAnimationFrame,
    cancelAnimationFrame: queue.cancelAnimationFrame
  });

  loop.start();
  assert.equal(queue.callbacks.size, 0);
  active = true;
  loop.start();
  assert.equal(queue.callbacks.size, 1);
  queue.runNext();
  assert.equal(draws, 1);
  active = false;
  queue.runNext();
  assert.equal(queue.callbacks.size, 0);
  assert.equal(draws, 1);
});
