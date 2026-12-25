import { useEffect, useRef } from 'react';
import { createAnimationLoop } from '../utils/animationLoop.mjs';

function isLowPowerOrTouch() {
  const coarse = matchMedia('(hover: none), (pointer: coarse)').matches;
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
  const saveData = Boolean(navigator.connection?.saveData);
  return coarse || lowCores || lowMemory || saveData;
}

export default function ParticleBackground({ paused = false }) {
  const canvasRef = useRef(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    let points = [];
    let width = 0;
    let height = 0;
    let accent = '#00f2fe';

    const readAccent = () => {
      accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#00f2fe';
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const animate = !document.hidden && !motionPreference.matches && !isLowPowerOrTouch() && !pausedRef.current;
      points.forEach((point, index) => {
        if (animate) {
          point.x += point.dx;
          point.y += point.dy;
          if (point.x < 0 || point.x > width) point.dx *= -1;
          if (point.y < 0 || point.y > height) point.dy *= -1;
        }
        context.beginPath();
        context.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
        context.fillStyle = accent;
        context.globalAlpha = 0.42;
        context.fill();
        for (let other = index + 1; other < points.length; other += 1) {
          const next = points[other];
          const distance = Math.hypot(point.x - next.x, point.y - next.y);
          if (distance < 120) {
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(next.x, next.y);
            context.strokeStyle = accent;
            context.globalAlpha = (1 - distance / 120) * 0.08;
            context.stroke();
          }
        }
      });
      context.globalAlpha = 1;
    };

    const resize = () => {
      const lowPower = isLowPowerOrTouch();
      const ratio = lowPower ? 1 : Math.min(devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      readAccent();
      const maxParticles = lowPower ? 14 : 44;
      const minParticles = lowPower ? 8 : 14;
      const particleCount = Math.min(maxParticles, Math.max(minParticles, Math.round((width * height) / 45000)));
      points = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 1.8 + 0.4
      }));
      draw();
    };

    const animation = createAnimationLoop({
      draw,
      shouldRun: () => !document.hidden && !motionPreference.matches && !isLowPowerOrTouch() && !pausedRef.current
    });

    const syncLoop = () => {
      if (document.hidden || motionPreference.matches || isLowPowerOrTouch() || pausedRef.current) {
        animation.stop();
        if (!document.hidden) draw();
      } else {
        animation.start();
      }
    };

    const themeObserver = new MutationObserver(() => {
      readAccent();
      draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const onPauseSync = () => syncLoop();
    resize();
    syncLoop();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', syncLoop);
    window.addEventListener('chat-pause-change', onPauseSync);
    motionPreference.addEventListener('change', syncLoop);

    return () => {
      animation.stop();
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', syncLoop);
      window.removeEventListener('chat-pause-change', onPauseSync);
      motionPreference.removeEventListener('change', syncLoop);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new Event('chat-pause-change'));
  }, [paused]);

  return <canvas id="bg-canvas" ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
