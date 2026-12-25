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
          Ask my AI assistant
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
        className="relative flex h-[65px] w-[65px] items-center justify-center rounded-full border-0 bg-[var(--accent)] text-black shadow-[0_10px_30px_rgba(var(--accent-rgb),.4)] transition active:scale-95 active:brightness-95"
      >
        <span aria-hidden="true" className="chat-launcher-online absolute right-[2px] top-[2px] h-3 w-3 rounded-full border-2 border-[var(--bg)] bg-green-500" />
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[30px] w-[30px]">
          <path d="M12 3v2"/>
          <path d="M8 5h8a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z"/>
          <path d="M8 22v-3m8 3v-3M4 11H2v4h2m16-4h2v4h-2"/>
          <circle cx="9" cy="11" r="1" fill="currentColor" stroke="none"/>
          <circle cx="15" cy="11" r="1" fill="currentColor" stroke="none"/>
          <path d="M9 15h6"/>
        </svg>
      </button>
    </div>
  );
}
