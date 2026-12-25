import { useCallback, useEffect, useRef, useState } from 'react';
import { sendChat } from '../services/chatApi.js';
import { createChatSession, MAX_MESSAGE_LENGTH } from '../utils/chatSession.mjs';

export { MAX_MESSAGE_LENGTH };

export default function useChat(chatSender = sendChat) {
  const sessionRef = useRef(null);
  const [state, setState] = useState(() => {
    const session = createChatSession({
      chatSender,
      onChange: (nextState) => setState(nextState)
    });
    sessionRef.current = session;
    return session.getState();
  });

  useEffect(() => () => sessionRef.current?.dispose(), []);

  const send = useCallback((raw) => sessionRef.current.send(raw), []);
  const retry = useCallback(() => sessionRef.current.retry(), []);
  const stop = useCallback(() => sessionRef.current.stop(), []);
  const clear = useCallback(() => sessionRef.current.clear(), []);
  const clearStatus = useCallback(() => sessionRef.current.clearStatus(), []);

  return {
    messages: state.messages,
    status: state.status,
    pending: state.pending,
    failed: state.failed,
    canRetry: state.canRetry,
    send,
    retry,
    stop,
    clear,
    clearStatus
  };
}
