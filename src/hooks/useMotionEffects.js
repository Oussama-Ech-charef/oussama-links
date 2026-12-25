import { useEffect } from 'react';

export default function useMotionEffects(cardRef) {
  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!fine.matches) return undefined;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, frame = null;
    const rippleTimers = new Map();
    const tick = () => {
      frame = null; rx += (x - rx) * .2; ry += (y - ry) * .2;
      dot.style.transform = `translate3d(${x - 5}px,${y - 5}px,0)`; ring.style.transform = `translate3d(${rx - 22.5}px,${ry - 22.5}px,0)`;
      if (Math.abs(x-rx) > .5 || Math.abs(y-ry) > .5) frame = requestAnimationFrame(tick);
    };
    const move = (event) => {
      if (reduced.matches || !fine.matches || event.pointerType === 'touch') return;
      document.body.classList.add('custom-cursor-active');
      x = event.clientX; y = event.clientY;
      if (frame === null) frame = requestAnimationFrame(tick);
    };
    const over = (event) => {
      if (event.pointerType === 'touch') return;
      const target = event.target;
      const isControl = Boolean(target?.closest?.('a,button:not(:disabled)'));
      const isText = !isControl && Boolean(target?.closest?.('textarea,.chat-msg'));
      document.body.classList.toggle('cursor-hover', isControl);
      document.body.classList.toggle('cursor-text-subtle', isText);
    };
    const leaveWindow = () => {
      document.body.classList.remove('custom-cursor-active', 'cursor-hover', 'cursor-text-subtle');
    };
    const card = cardRef.current;
    const tilt = (event) => {
      if (reduced.matches || innerWidth < 1024 || !card) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const y = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const rotateY = Math.max(-3, Math.min(3, x * 3));
      const rotateX = Math.max(-3, Math.min(3, y * -3));
      card.style.setProperty('--tilt-x', `${rotateX}deg`);
      card.style.setProperty('--tilt-y', `${rotateY}deg`);
      card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`); card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
    };
    const reset = () => { card?.style.removeProperty('--tilt-x'); card?.style.removeProperty('--tilt-y'); };
    const magnetic = (event) => { if (reduced.matches || !fine.matches) return; const target = event.target.closest('.magnetic'); if (!target) return; const rect = target.getBoundingClientRect(); target.style.setProperty('--mag-x', `${(event.clientX - rect.left - rect.width / 2) * .35}px`); target.style.setProperty('--mag-y', `${(event.clientY - rect.top - rect.height / 2) * .35}px`); };
    const magneticReset = (event) => { const target = event.target.closest('.magnetic'); target?.style.removeProperty('--mag-x'); target?.style.removeProperty('--mag-y'); };
    const ripple = (event) => {
      if (reduced.matches || event.pointerType === 'touch') return;
      const element = document.createElement('span'); element.className = 'click-ripple';
      element.style.left = `${event.clientX}px`; element.style.top = `${event.clientY}px`; document.body.appendChild(element);
      const timer = window.setTimeout(() => { element.remove(); rippleTimers.delete(timer); }, 620);
      rippleTimers.set(timer, element);
    };
    const preferenceChange = () => { if (reduced.matches || !fine.matches) { if (frame !== null) cancelAnimationFrame(frame); frame = null; document.body.classList.remove('custom-cursor-active','cursor-hover','cursor-text-subtle'); reset(); document.querySelectorAll('.magnetic').forEach((element) => { element.style.removeProperty('--mag-x'); element.style.removeProperty('--mag-y'); }); } };
    fine.addEventListener('change', preferenceChange); reduced.addEventListener('change', preferenceChange);
    window.addEventListener('pointermove', move); document.addEventListener('pointerover', over); document.documentElement.addEventListener('pointerleave', leaveWindow); window.addEventListener('blur', leaveWindow); card?.addEventListener('pointermove', tilt); card?.addEventListener('pointerleave', reset); document.addEventListener('pointermove', magnetic); document.addEventListener('pointerout', magneticReset); document.addEventListener('pointerdown', ripple);
    return () => { if (frame !== null) cancelAnimationFrame(frame); rippleTimers.forEach((element, timer) => { clearTimeout(timer); element.remove(); }); rippleTimers.clear(); window.removeEventListener('pointermove', move); document.removeEventListener('pointerover', over); document.documentElement.removeEventListener('pointerleave', leaveWindow); window.removeEventListener('blur', leaveWindow); card?.removeEventListener('pointermove', tilt); card?.removeEventListener('pointerleave', reset); document.removeEventListener('pointermove', magnetic); document.removeEventListener('pointerout', magneticReset); document.removeEventListener('pointerdown', ripple); fine.removeEventListener('change', preferenceChange); reduced.removeEventListener('change', preferenceChange); document.body.classList.remove('custom-cursor-active', 'cursor-hover', 'cursor-text-subtle'); };
  }, [cardRef]);
}
