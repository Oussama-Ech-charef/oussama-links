import { useEffect, useRef, useState } from 'react';
import useChat, { MAX_MESSAGE_LENGTH } from '../hooks/useChat.js';
import ChatMarkdown from './ChatMarkdown.jsx';
import { restoreStoppedDraft } from '../utils/chatSession.mjs';

const suggestions = [
  { label: './skills.sh', prompt: "What's your tech stack?" },
  { label: './projects.sh', prompt: 'Are you taking new projects?' },
  { label: './contact.sh', prompt: 'How can I contact you?' },
  { label: './services.sh', prompt: 'What services do you offer?' }
];
const COUNTER_THRESHOLD = 900;
const MAX_TEXTAREA_HEIGHT = 120;
const timeFormatter = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

function formatTimestamp(timestamp) {
  if (!timestamp) return '';
  try {
    return timeFormatter.format(timestamp);
  } catch {
    return '';
  }
}

function RobotIcon({ className = 'h-6 w-6' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 3v2"/>
      <path d="M8 5h8a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z"/>
      <path d="M8 22v-3m8 3v-3M4 11H2v4h2m16-4h2v4h-2"/>
      <circle cx="9" cy="11" r="1" fill="currentColor" stroke="none"/>
      <circle cx="15" cy="11" r="1" fill="currentColor" stroke="none"/>
      <path d="M9 15h6"/>
    </svg>
  );
}

export default function ChatWidget({ initialOpen = false, onOpenChange } = {}) {
  const [open, setOpen] = useState(initialOpen);
  const [input, setInput] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [showPrivacyDetails, setShowPrivacyDetails] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [shortViewport, setShortViewport] = useState(false);
  const { messages, status, pending, failed, canRetry, send, retry, stop, clear, clearStatus } = useChat();
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const messagesRef = useRef(null);
  const lastMessageRef = useRef(null);
  const prevMessageCountRef = useRef(messages.length);
  const userScrolledUpRef = useRef(false);
  const inputRef = useRef(null);
  const inputValueRef = useRef('');

  const trimmedLength = input.trim().length;
  const isOverLimit = trimmedLength > MAX_MESSAGE_LENGTH;
  const showCounter = input.length >= COUNTER_THRESHOLD || isOverLimit;
  const canSend = !pending && trimmedLength > 0 && !isOverLimit;
  const nothingToClear = messages.length <= 1 && !input && !pending;
  const headerStatus = pending ? 'Thinking...' : failed ? 'Unavailable' : 'Ready to help';

  const resizeTextarea = (element) => {
    if (!element) return;
    element.style.height = 'auto';
    const scrollHeight = element.scrollHeight;
    const nextHeight = Math.min(scrollHeight, MAX_TEXTAREA_HEIGHT);
    element.style.height = `${Math.max(44, nextHeight)}px`;
    element.style.overflowY = scrollHeight > MAX_TEXTAREA_HEIGHT ? 'auto' : 'hidden';
  };

  useEffect(() => {
    onOpenChange?.(open);
    if (open) {
      resizeTextarea(inputRef.current);
    } else {
      setInputFocused(false);
    }
  }, [onOpenChange, open]);

  useEffect(() => {
    resizeTextarea(inputRef.current);
  }, [input]);

  const handleMessagesScroll = () => {
    const container = messagesRef.current;
    if (!container) return;
    const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    userScrolledUpRef.current = distanceFromBottom > 24;
  };

  useEffect(() => {
    const container = messagesRef.current;
    const prevCount = prevMessageCountRef.current;
    prevMessageCountRef.current = messages.length;
    if (!container) return;

    if (messages.length <= 1) {
      userScrolledUpRef.current = false;
      container.scrollTop = 0;
      return;
    }

    if (userScrolledUpRef.current) return;

    const lastMessage = messages[messages.length - 1];
    if (messages.length > prevCount && lastMessage?.role === 'model' && lastMessageRef.current) {
      container.scrollTop = Math.max(0, lastMessageRef.current.offsetTop - container.offsetTop);
      return;
    }

    container.scrollTop = container.scrollHeight;
  }, [messages, pending, status]);

  useEffect(() => {
    const escape = (event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const outside = (event) => {
      const path = event.composedPath?.();
      const clickedInside = rootRef.current && (path?.includes(rootRef.current) || rootRef.current.contains(event.target));
      if (open && rootRef.current && !clickedInside) setOpen(false);
    };
    document.addEventListener('keydown', escape);
    document.addEventListener('click', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('click', outside);
    };
  }, [open]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return undefined;

    const updateViewport = () => {
      const vv = window.visualViewport;
      const height = vv?.height ?? window.innerHeight;
      const offsetTop = vv?.offsetTop ?? 0;
      const bottomInset = Math.max(0, Math.round(window.innerHeight - (offsetTop + height)));
      panel.style.setProperty('--chat-vv-height', `${Math.round(height)}px`);
      panel.style.setProperty('--chat-vv-bottom', `${bottomInset}px`);
      setShortViewport(height <= 540);
    };
    updateViewport();

    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateViewport);
    vv?.addEventListener('scroll', updateViewport);
    window.addEventListener('resize', updateViewport);

    const isPhoneLayout = window.innerWidth <= 640 || window.innerHeight <= 520;
    const savedScrollY = window.scrollY;
    const prevStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
      overflow: document.body.style.overflow
    };
    if (isPhoneLayout) {
      document.body.style.position = 'fixed';
      document.body.style.top = `-${savedScrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
    }

    return () => {
      vv?.removeEventListener('resize', updateViewport);
      vv?.removeEventListener('scroll', updateViewport);
      window.removeEventListener('resize', updateViewport);
      panel.style.removeProperty('--chat-vv-height');
      panel.style.removeProperty('--chat-vv-bottom');
      setShortViewport(false);
      if (isPhoneLayout) {
        document.body.style.position = prevStyles.position;
        document.body.style.top = prevStyles.top;
        document.body.style.left = prevStyles.left;
        document.body.style.right = prevStyles.right;
        document.body.style.width = prevStyles.width;
        document.body.style.overflow = prevStyles.overflow;
        window.scrollTo(0, savedScrollY);
      }
    };
  }, [open]);

  const submit = (event, value = input) => {
    event?.preventDefault();
    event?.stopPropagation();
    setConfirmClear(false);
    const trimmed = value.trim();
    if (pending) return;
    if (!trimmed || trimmed.length > MAX_MESSAGE_LENGTH) {
      send(value);
      return;
    }
    userScrolledUpRef.current = false;
    inputValueRef.current = '';
    setInput('');
    if (shortViewport) {
      inputRef.current?.blur();
    }
    send(value);
  };

  const performClear = () => {
    userScrolledUpRef.current = false;
    setConfirmClear(false);
    clear();
    inputValueRef.current = '';
    setInput('');
  };

  const handleClearClick = () => {
    if (messages.length >= 6 && !confirmClear) {
      setConfirmClear(true);
      return;
    }
    performClear();
  };

  const handleStop = () => {
    const result = stop();
    const draft = result?.restoredDraft || '';
    const restoredInput = restoreStoppedDraft(inputValueRef.current, draft);
    if (draft && restoredInput !== inputValueRef.current) {
      inputValueRef.current = restoredInput;
      setInput(restoredInput);
    }
  };

  return (
    <div ref={rootRef} id="ai-assistant" className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-[max(1.25rem,env(safe-area-inset-right,0px))] z-[1000] md:bottom-[max(30px,env(safe-area-inset-bottom,0px))] md:right-[max(30px,env(safe-area-inset-right,0px))]">
      <button
        ref={toggleRef}
        id="ai-toggle"
        type="button"
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        title={open ? 'Close AI assistant' : 'Open AI assistant'}
        aria-controls="chat-panel"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`relative flex h-[52px] w-[52px] items-center justify-center rounded-[2px] border border-[var(--accent)] bg-[var(--accent)] font-mono text-base font-bold text-white shadow-[0_10px_28px_rgba(var(--accent-rgb),.38)] transition hover:bg-[var(--accent-hover)] active:scale-95 ${open ? 'chat-launcher-open' : ''}`}
      >
        <span aria-hidden="true">&gt;_</span>
        {!open && !failed && <span aria-hidden="true" className="chat-launcher-online absolute -right-[3px] -top-[3px] h-2.5 w-2.5 rounded-full border-2 border-[var(--bg)] bg-[#22c55e]" />}
      </button>

      <section
        ref={panelRef}
        id="chat-panel"
        aria-labelledby="chat-title"
        aria-hidden={!open}
        data-input-focused={inputFocused ? 'true' : 'false'}
        data-short-viewport={shortViewport ? 'true' : 'false'}
        className={`chat-panel absolute bottom-[68px] right-0 flex min-h-0 flex-col gap-0 overflow-hidden rounded-[2px] border border-[var(--border-light)] bg-[#120c0c] p-0 opacity-0 shadow-[0_24px_60px_rgba(0,0,0,.7)] ${open ? 'active translate-y-0' : 'pointer-events-none translate-y-4'}`}
      >
        <div className="chat-header flex shrink-0 items-center gap-2.5 border-b border-[var(--border-subtle)] bg-[#150e0e] px-3 py-2.5">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#d41111]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="chat-title" className="chat-title m-0 truncate font-mono text-[11px] font-bold tracking-[0.04em] text-white">root@oussama:~/chatbot</h2>
            <p className={`m-0 mt-0.5 flex items-center gap-1.5 font-mono text-[10px] leading-none uppercase ${failed ? 'text-[#f59e0b]' : 'text-[#22c55e]'}`}>
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${failed ? 'bg-[#f59e0b]' : 'bg-[#22c55e]'}`} aria-hidden="true" />
              {headerStatus}
            </p>
          </div>
          <button
            className="chat-clear flex h-7 shrink-0 items-center justify-center rounded-[2px] border border-[var(--border-light)] bg-transparent px-2 font-mono text-[10px] font-bold uppercase text-[#d1d5db] transition hover:border-[#d41111] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            type="button"
            aria-label="Clear chat"
            title="Clear chat"
            onClick={handleClearClick}
            disabled={nothingToClear}
          >
            CLR
          </button>
          <button
            className="chat-close flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border border-[var(--border-light)] bg-transparent font-mono text-[10px] font-bold text-[#d1d5db] transition hover:border-[#d41111] hover:text-white"
            type="button"
            aria-label="Close chat"
            title="Close chat"
            onClick={() => { setConfirmClear(false); setOpen(false); toggleRef.current?.focus(); }}
          >
            X
          </button>
        </div>

        <div ref={messagesRef} onScroll={handleMessagesScroll} className="chat-messages flex min-h-0 min-w-0 flex-1 flex-col items-stretch gap-3 overflow-x-hidden overflow-y-auto overscroll-contain bg-[#0a0505] px-3 py-3 font-mono" role="log" aria-live="polite" aria-relevant="additions text" aria-busy={pending}>
          {messages.map((message, index) => {
            const isUser = message.role === 'user';
            const isLast = index === messages.length - 1;
            const timeLabel = formatTimestamp(message.createdAt);
            return (
              <div ref={isLast ? lastMessageRef : undefined} key={`${index}-${message.role}`} className="flex w-full flex-col gap-1 items-start">
                <div
                  dir="auto"
                  className={`chat-msg w-full min-w-0 animate-[msgSlide_.3s_ease-out] rounded-[2px] px-2.5 py-2 font-mono text-[12px] leading-[1.55] ${
                    isUser
                      ? 'user-msg whitespace-pre-wrap border-l-2 border-[#d41111] bg-[rgba(212,17,17,.08)] text-white'
                      : 'ai-msg border-l-2 border-[rgba(255,255,255,.18)] bg-[rgba(255,255,255,.03)] text-[#d1d5db]'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.06em]">
                    <span className={isUser ? 'font-bold text-[#dc2626]' : 'font-bold text-[#22c55e]'}>
                      {isUser ? 'root@oussama:~$' : '[AI] OUTPUT'}
                    </span>
                    {timeLabel && (
                      <time className="chat-timestamp text-[10px] leading-none text-[#6b7280]">
                        {timeLabel}
                      </time>
                    )}
                  </div>
                  {isUser ? message.content : <ChatMarkdown source={message.content}/>}
                  {message.truncated && (
                    <p className="mt-1.5 mb-0 text-[10px] italic text-[#9ca3af]">// reply truncated</p>
                  )}
                </div>
              </div>
            );
          })}
          {pending && (
            <div className="flex items-start gap-2 self-start">
              <span className="chat-msg-avatar chat-thinking-avatar mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[var(--glass-border)] bg-[var(--chat-msg-bg)] text-[var(--accent)]" aria-hidden="true">
                <RobotIcon className="h-3.5 w-3.5"/>
              </span>
              <div className="chat-msg ai-msg chat-thinking flex items-center gap-2 rounded-[18px] px-3.5 py-3" role="status" aria-label="Assistant is thinking">
                <span className="thinking-dots flex items-center gap-1" aria-hidden="true">
                  <span className="thinking-dot"/>
                  <span className="thinking-dot"/>
                  <span className="thinking-dot"/>
                </span>
              </div>
            </div>
          )}

          {messages.length <= 1 && (
            <div className="chat-suggestions-wrap flex flex-col gap-2 pt-1" aria-label="Suggested questions">
              <span className="chat-suggestions-label px-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#6b7280]">Quick commands</span>
              <div className="chat-suggestions flex flex-row flex-wrap items-start gap-1.5">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion.label}
                    type="button"
                    disabled={pending}
                    aria-label={suggestion.prompt}
                    className="user-option flex min-h-[30px] w-fit max-w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[rgba(255,255,255,.15)] bg-[#150e0e] px-2.5 py-1 text-left font-mono text-[11px] font-bold text-[#d1d5db] transition hover:border-[#d41111] hover:bg-[rgba(212,17,17,.12)] hover:text-white disabled:cursor-wait disabled:opacity-50"
                    onClick={(event) => submit(event, suggestion.prompt)}
                  >
                    <span>{suggestion.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {confirmClear && (
            <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[rgba(var(--accent-rgb),.28)] bg-[rgba(var(--accent-rgb),.08)] px-3 py-2 text-xs" role="region" aria-label="Confirm clear chat">
              <span className="font-medium text-[var(--text)]">Clear conversation?</span>
              <div className="flex items-center gap-1.5">
                <button type="button" className="min-h-[32px] rounded-lg border border-[var(--glass-border)] bg-[var(--btn-bg)] px-2.5 py-1 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]" onClick={() => setConfirmClear(false)}>Cancel</button>
                <button type="button" className="min-h-[32px] rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-black transition hover:brightness-110" onClick={performClear}>Clear</button>
              </div>
            </div>
          )}
        </div>

        <div className="chat-footer flex shrink-0 flex-col gap-2 border-t border-[var(--border-subtle)] bg-[#120c0c] px-3 py-2.5">
        <form className="chat-form shrink-0" onSubmit={(event) => submit(event)}>
          <label htmlFor="chat-input" className="visually-hidden">Your message</label>
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              dir="auto"
              className="chat-input min-h-[44px] max-h-[120px] min-w-0 flex-1 resize-none overflow-x-hidden overflow-y-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--chat-msg-bg)] px-3.5 py-2.5 text-[16px] leading-[1.4] text-[var(--text)] outline-none transition-colors focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] md:text-[14px]"
              id="chat-input"
              name="message"
              rows="1"
              placeholder="Write a message…"
              enterKeyHint="send"
              aria-invalid={isOverLimit || undefined}
              value={input}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onChange={(event) => {
                inputValueRef.current = event.target.value;
                setInput(event.target.value);
                if (status) clearStatus();
              }}
              onKeyDown={(event) => {
                const isDesktopPointer = typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
                if (isDesktopPointer && event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
                  event.preventDefault();
                  if (canSend) submit(event);
                }
              }}
            />
            {pending ? (
              <button
                className="chat-stop flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent bg-[var(--accent)] text-black transition hover:brightness-110 active:scale-95 active:brightness-95"
                id="chat-stop"
                type="button"
                aria-label="Stop"
                title="Stop"
                onPointerDown={(event) => event.preventDefault()}
                onMouseDown={(event) => event.preventDefault()}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  handleStop();
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <rect x="6" y="6" width="12" height="12" rx="2"/>
                </svg>
              </button>
            ) : (
              <button
                className="chat-send flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent bg-[var(--accent)] text-black transition active:scale-95 active:brightness-95 disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100"
                id="chat-send"
                type="submit"
                aria-label="Send message"
                title="Send message"
                disabled={!canSend}
                onPointerDown={(event) => event.preventDefault()}
                onMouseDown={(event) => event.preventDefault()}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] -rotate-12">
                  <path d="M22 2 11 13"/>
                  <path d="m22 2-7 20-4-9-9-4 20-7z"/>
                </svg>
              </button>
            )}
          </div>

          {(status || showCounter) && (
            <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px]">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <p className="chat-status m-0 min-h-[1.1em] flex-1" role="status" aria-live="polite">
                  {status}
                </p>
                {canRetry && !pending && (
                  <button
                    type="button"
                    className="chat-retry inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-[rgba(var(--accent-rgb),.35)] bg-[rgba(var(--accent-rgb),.1)] px-3 text-[11px] font-semibold text-[var(--accent)] transition hover:border-[var(--accent)] hover:bg-[rgba(var(--accent-rgb),.18)] active:scale-95 active:bg-[rgba(var(--accent-rgb),.24)]"
                    onClick={() => {
                      userScrolledUpRef.current = false;
                      retry();
                    }}
                  >
                    Retry
                  </button>
                )}
              </div>
              {showCounter && (
                <span className={`shrink-0 tabular-nums ${isOverLimit ? 'font-semibold text-[var(--chat-error)]' : 'opacity-65'}`}>
                  {trimmedLength} / {MAX_MESSAGE_LENGTH}
                </span>
              )}
            </div>
          )}
        </form>

        <div className="chat-privacy flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] leading-[1.4] text-[var(--chat-muted)]">
          <span>Powered by Google Gemini. Don’t share sensitive info.</span>
          <button type="button" className="chat-details rounded px-1 py-0.5 font-semibold text-[var(--chat-link)] underline underline-offset-2 hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] active:opacity-70" aria-expanded={showPrivacyDetails} aria-controls="chat-privacy-details" onClick={() => setShowPrivacyDetails((expanded) => !expanded)}>Details</button>
          <p id="chat-privacy-details" hidden={!showPrivacyDetails} className="chat-privacy-details m-0 basis-full text-[11px] leading-[1.4] text-[var(--chat-muted)]">Messages are processed by Google Gemini and may be used to improve its products on the free tier. Do not share sensitive info.</p>
        </div>
        </div>
      </section>
    </div>
  );
}
