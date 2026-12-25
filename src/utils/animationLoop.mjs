export function createAnimationLoop({
  draw,
  shouldRun,
  requestAnimationFrame: requestFrame = globalThis.requestAnimationFrame,
  cancelAnimationFrame: cancelFrame = globalThis.cancelAnimationFrame
}) {
  let frameId = null;
  let running = false;

  const tick = () => {
    frameId = null;
    if (!running || !shouldRun()) return;

    draw();
    if (running && shouldRun()) frameId = requestFrame(tick);
  };

  return {
    start() {
      running = true;
      if (frameId === null && shouldRun()) frameId = requestFrame(tick);
    },
    stop() {
      running = false;
      if (frameId !== null) cancelFrame(frameId);
      frameId = null;
    }
  };
}
