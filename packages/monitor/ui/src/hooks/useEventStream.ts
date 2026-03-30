import { useEffect, useRef, useCallback, useState } from 'react';

export interface NetworkEvent {
  type: string;
  data: Record<string, unknown>;
}

/**
 * SSE hook — connects to /api/stream and pushes events into state.
 * Keeps a ring buffer of the most recent `maxEvents` events.
 */
export function useEventStream(maxEvents = 200) {
  const [events, setEvents] = useState<NetworkEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const eventsRef = useRef<NetworkEvent[]>([]);

  const addEvent = useCallback(
    (event: NetworkEvent) => {
      eventsRef.current = [event, ...eventsRef.current].slice(0, maxEvents);
      setEvents([...eventsRef.current]);
    },
    [maxEvents],
  );

  useEffect(() => {
    const es = new EventSource('/api/stream');

    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);

    es.onmessage = (msg) => {
      try {
        const event = JSON.parse(msg.data) as NetworkEvent;
        addEvent(event);
      } catch {
        // ignore malformed events
      }
    };

    return () => {
      es.close();
      setConnected(false);
    };
  }, [addEvent]);

  return { events, connected };
}
