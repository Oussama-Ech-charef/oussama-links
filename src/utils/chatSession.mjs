export const MAX_MESSAGE_LENGTH = 1200;
export const GREETING_CONTENT = "Hi! I can answer questions about Oussama's profile, technologies, services, and public links.";
export const GREETING_MESSAGE = {
  role: 'model',
  content: GREETING_CONTENT
};

export function restoreStoppedDraft(currentDraft, unansweredDraft) {
  return currentDraft === '' ? unansweredDraft : currentDraft;
}

function createGreeting(createdAt = Date.now()) {
  return { role: 'model', content: GREETING_CONTENT, createdAt };
}

function classifyError(error, abortReason) {
  if (error?.name === 'AbortError') {
    if (abortReason === 'user' || abortReason === 'clear') return null;
    return 'The AI assistant took too long to answer. Please try again.';
  }
  if (error?.status === 504 || error?.code === 'gemini_timeout') {
    return 'The AI assistant took too long to answer. Please try again.';
  }
  if (error?.status === 429 || error?.code === 'gemini_quota' || error?.code === 'rate_limited') {
    return error.message || 'The free AI quota has been exceeded. Please try again later.';
  }
  if (error?.status === 503 || error?.code === 'gemini_busy' || error?.code === 'gemini_unavailable') {
    return error.message || 'The AI service is temporarily unavailable. Please try again in a moment.';
  }
  return error?.message || 'Connection problem. Please try again.';
}

export function createChatSession({ chatSender, onChange, timeoutMs = 32000 }) {
  let state = {
    messages: [createGreeting()],
    conversation: [],
    status: '',
    pending: false,
    failed: false,
    canRetry: false
  };
  let controller = null;
  let timeoutId = null;
  let requestId = 0;
  let abortReason = null;
  let lastFailedTurn = null;
  let activeUserTurn = null;
  let retryCount = 0;

  const emit = (patch) => {
    state = { ...state, ...patch };
    onChange?.(state);
  };

  const clearTimer = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  const stop = () => {
    if (!controller) return { restoredDraft: '' };
    abortReason = 'user';
    requestId += 1;
    clearTimer();
    controller.abort();
    controller = null;

    const draft = activeUserTurn?.content || '';
    activeUserTurn = null;
    const last = state.messages[state.messages.length - 1];
    const nextMessages = last?.role === 'user' && last.content === draft
      ? state.messages.slice(0, -1)
      : state.messages;

    emit({
      messages: nextMessages,
      pending: false,
      status: '',
      failed: false,
      canRetry: false
    });
    return { restoredDraft: draft };
  };

  const clearStatus = () => {
    if (state.status || state.canRetry) emit({ status: '', canRetry: false });
  };

  const clear = () => {
    requestId += 1;
    if (controller) {
      abortReason = 'clear';
      clearTimer();
      controller.abort();
      controller = null;
    }
    lastFailedTurn = null;
    activeUserTurn = null;
    retryCount = 0;
    emit({
      messages: [createGreeting()],
      conversation: [],
      status: '',
      pending: false,
      failed: false,
      canRetry: false
    });
  };

  const dispose = () => {
    requestId += 1;
    if (controller) {
      abortReason = 'unmount';
      clearTimer();
      controller.abort();
      controller = null;
    }
    activeUserTurn = null;
  };

  const executeRequest = async (userTurn, currentRetryCount) => {
    const requestMessages = [...state.conversation, userTurn].slice(-12);
    const currentController = new AbortController();
    controller = currentController;
    activeUserTurn = userTurn;
    abortReason = null;
    const reqId = ++requestId;
    const startedAt = Date.now();
    let httpStatus = null;
    let geminiErrorCode = null;
    let model = null;

    clearTimer();
    timeoutId = setTimeout(() => {
      abortReason = 'timeout';
      currentController.abort();
    }, timeoutMs);

    try {
      const { reply, truncated } = await chatSender(requestMessages, currentController.signal, {
        retryCount: currentRetryCount
      });
      httpStatus = 200;
      if (reqId !== requestId) return null;
      lastFailedTurn = null;
      activeUserTurn = null;
      retryCount = 0;
      emit({
        conversation: [...state.conversation, userTurn, { role: 'model', content: reply }].slice(-12),
        messages: [
          ...state.messages,
          { role: 'model', content: reply, createdAt: Date.now(), ...(truncated ? { truncated: true } : {}) }
        ],
        failed: false,
        canRetry: false
      });
      return true;
    } catch (error) {
      httpStatus = error?.status ?? null;
      geminiErrorCode = error?.code ?? (error?.name === 'AbortError' ? 'client_abort' : null);
      if (reqId !== requestId) return null;
      const errorMessage = classifyError(error, abortReason);
      if (errorMessage === null) return null;
      lastFailedTurn = userTurn;
      activeUserTurn = null;
      emit({ status: errorMessage, failed: true, canRetry: true });
      return false;
    } finally {
      console.info('[useChat] attempt', {
        attempt: currentRetryCount + 1,
        retryCount: currentRetryCount,
        model,
        httpStatus,
        geminiErrorCode,
        durationMs: Date.now() - startedAt
      });
      if (reqId === requestId) {
        clearTimer();
        controller = null;
        abortReason = null;
        emit({ pending: false });
      }
    }
  };

  const send = async (raw) => {
    const message = String(raw ?? '').trim();
    if (state.pending) return null;
    if (!message) {
      emit({ status: 'Write a message before sending.', canRetry: false });
      return null;
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      emit({ status: 'Please keep your message under 1,200 characters.', canRetry: false });
      return null;
    }

    const userTurn = { role: 'user', content: message };
    const userMessage = { ...userTurn, createdAt: Date.now() };
    retryCount = 0;
    lastFailedTurn = null;
    emit({
      status: '',
      messages: [...state.messages, userMessage],
      pending: true,
      failed: false,
      canRetry: false
    });

    return executeRequest(userTurn, 0);
  };

  const retry = async () => {
    if (state.pending || !lastFailedTurn) return null;
    retryCount += 1;
    emit({
      status: '',
      pending: true,
      failed: false,
      canRetry: false
    });
    return executeRequest(lastFailedTurn, retryCount);
  };

  return {
    getState: () => state,
    send,
    retry,
    stop,
    clear,
    dispose,
    clearStatus
  };
}
