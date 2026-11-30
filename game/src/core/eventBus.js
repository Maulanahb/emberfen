export function createEventBus() {
  const listeners = new Map();

  function on(event, handler) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(handler);
    return () => listeners.get(event)?.delete(handler);
  }

  function emit(event, payload) {
    const bucket = listeners.get(event);
    if (!bucket) return;
    for (const fn of bucket) fn(payload);
  }

  return { on, emit };
}
