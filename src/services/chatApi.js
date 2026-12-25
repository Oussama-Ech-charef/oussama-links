const apiUrl = import.meta.env.MODE === 'pages'
  ? (import.meta.env.VITE_CHAT_API_URL || 'https://YOUR-VERCEL-PROJECT.vercel.app/api/chat')
  : '/api/chat';

export async function sendChat(messages, signal, meta = {}) {
  const attempt = (meta.retryCount ?? 0) + 1;
  const retryCount = meta.retryCount ?? 0;
  const startedAt = Date.now();
  let httpStatus = null;
  let geminiErrorCode = null;
  let model = null;

  try {
    const payloadMessages = Array.isArray(messages)
      ? messages.map(({ role, content }) => ({ role, content }))
      : [];
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: payloadMessages }),
      signal
    });
    httpStatus = response.status;
    const result = await response.json().catch(() => ({}));
    geminiErrorCode = result.error?.code || null;
    model = result.model || null;

    if (!response.ok) {
      const error = new Error(result.error?.message || 'I could not answer just now. Please try again.');
      error.status = response.status;
      error.code = geminiErrorCode;
      throw error;
    }
    if (typeof result.reply !== 'string' || !result.reply.trim()) {
      const error = new Error('I could not create a reply just now. Please try again.');
      error.status = response.status;
      error.code = 'empty_reply';
      throw error;
    }
    return { reply: result.reply, truncated: Boolean(result.truncated) };
  } catch (error) {
    if (error?.name === 'AbortError') {
      geminiErrorCode = 'client_abort';
    }
    throw error;
  } finally {
    console.info('[chatApi] attempt', {
      attempt,
      retryCount,
      model,
      httpStatus,
      geminiErrorCode,
      durationMs: Date.now() - startedAt
    });
  }
}
