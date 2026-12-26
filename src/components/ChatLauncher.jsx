import { lazy, Suspense, useEffect, useState } from 'react';

const ChatWidget = lazy(() => import('./ChatWidget.jsx'));
const TOOLTIP_STORAGE_KEY = 'ai_tooltip_seen';

function hasSeenTooltip() {
  try {
    return window.localStorage.getItem(TOOLTIP_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markTooltipSeen() {
  try {
    window.localStorage.setItem(TOOLTIP_STORAGE_KEY, '1');
  } catch { /* ignore storage restrictions */ }
}

export default function ChatLauncher({ onOpenChange }) {
  const [activated, setActivated] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    if (activated || hasSeenTooltip()) return undefined;
    let hideTimer;
    const showTimer = window.setTimeout(() => {
      setShowTooltip(true);
      markTooltipSeen();
      hideTimer = window.setTimeout(() => setShowTooltip(false), 6000);
    }, 2500);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [activated]);

  if (activated) {
    return (
      <Suspense fallback={null}>
        <ChatWidget initialOpen={true} onOpenChange={onOpenChange} />
      </Suspense>
    );
  }

  return (
    <div id="ai-assistant" className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-[max(1.25rem,env(safe-area-inset-right,0px))] z-[1000] md:bottom-[max(30px,env(safe-area-inset-bottom,0px))] md:right-[max(30px,env(safe-area-inset-right,0px))]">
      {showTooltip && (
        <div
          role="status"
          className="pointer-events-none absolute bottom-[76px] right-0 whitespace-nowrap rounded-xl border border-[var(--glass-border)] bg-[var(--panel-bg)] px-3 py-1.5 text-xs font-medium text-[var(--text)] shadow-lg backdrop-blur-md motion-safe:animate-[msgSlide_.3s_ease-out]"
        >
          Ask via terminal
        </div>
      )}
      <button
        id="ai-toggle"
        type="button"
        aria-label="Open AI assistant"
        title="Open AI assistant"
        aria-controls="chat-panel"
        aria-expanded={false}
        onClick={() => {
          setShowTooltip(false);
          markTooltipSeen();
          setActivated(true);
        }}
        className="relative flex h-[52px] w-[52px] items-center justify-center rounded-[2px] border border-[var(--accent)] bg-[var(--accent)] font-mono text-base font-bold text-white shadow-[0_10px_28px_rgba(var(--accent-rgb),.38)] transition hover:bg-[var(--accent-hover)] active:scale-95"
      >
        <span aria-hidden="true" className="chat-launcher-online absolute -right-[3px] -top-[3px] h-2.5 w-2.5 rounded-full border-2 border-[var(--bg)] bg-[#22c55e]" />
        <span aria-hidden="true">&gt;_</span>
      </button>
    </div>
  );
}
