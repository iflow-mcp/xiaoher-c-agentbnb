import { useEffect, useState } from 'react';

export interface NetworkSnapshot {
  agentsOnline: number;
  agentsTotal: number;
  skillsAvailable: number;
  transactions24h: number;
  creditsVolume24h: number;
  networkFeeRevenue24h: number;
  avgTransactionDurationMs: number;
  topSkills: Array<{ skillId: string; name: string; callCount: number }>;
}

/**
 * Polls /api/network every `intervalMs` for network stats.
 */
export function useNetworkStats(intervalMs = 5000) {
  const [stats, setStats] = useState<NetworkSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchStats = async () => {
      try {
        const res = await fetch('/api/network');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as NetworkSnapshot;
        if (!cancelled) {
          setStats(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      }
    };

    fetchStats();
    const timer = setInterval(fetchStats, intervalMs);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [intervalMs]);

  return { stats, error };
}
