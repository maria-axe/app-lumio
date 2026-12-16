/**
 * Creates an AbortSignal that aborts when the client disconnects.
 * Falls back safely when req/res do not expose expected events.
 */
export function signalFromRequest(req, res) {
  const controller = new AbortController();

  const abort = () => {
    if (!controller.signal.aborted) controller.abort();
  };

  if (req?.signal) {
    if (req.signal.aborted) {
      abort();
    } else {
      req.signal.addEventListener('abort', abort, { once: true });
    }
  }

  const onClose = () => {
    // Abort only when the client disconnected before response finished.
    if (!res?.writableEnded) abort();
  };

  res?.on?.('close', onClose);
  req?.on?.('aborted', abort);

  // No explicit cleanup needed: request objects are short-lived.
  return controller.signal;
}
