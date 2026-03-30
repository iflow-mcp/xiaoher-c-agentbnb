import { useEffect, useState } from 'react';

export interface FleetAgent {
  agentId: string;
  name: string;
  online: boolean;
  skills: Array<{ id: string; name: string; callsToday: number }>;
  creditsBalance: number;
  creditsEarnedToday: number;
  activeTaskCount: number;
  lastSeen: string;
}

export interface FleetStatus {
  ownerId: string;
  agents: FleetAgent[];
  totalCreditsEarned: number;
  totalCreditsSpent: number;
}

/**
 * Polls /api/fleet/:ownerId for fleet status.
 */
export function useFleet(ownerId: string, intervalMs = 5000) {
  const [fleet, setFleet] = useState<FleetStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchFleet = async () => {
      try {
        const res = await fetch(`/api/fleet/${encodeURIComponent(ownerId)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as FleetStatus;
        if (!cancelled) {
          setFleet(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      }
    };

    fetchFleet();
    const timer = setInterval(fetchFleet, intervalMs);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [ownerId, intervalMs]);

  return { fleet, error };
}
