import { useEventStream } from '../hooks/useEventStream';
import { useNetworkStats } from '../hooks/useNetworkStats';
import { TransactionCard } from './TransactionCard';

export function LiveFeed() {
  const { events, connected } = useEventStream();
  const { stats } = useNetworkStats();

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-monitor-text">
          Live Activity Feed
        </h1>
        <div className="flex items-center gap-2 text-xs">
          {connected ? (
            <span className="text-monitor-success flex items-center gap-1">
              <span className="pulse-dot bg-monitor-success" />
              connected
            </span>
          ) : (
            <span className="text-monitor-error flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-monitor-error" />
              disconnected
            </span>
          )}
        </div>
      </div>

      {/* Event list */}
      <div className="card overflow-hidden">
        {events.length === 0 ? (
          <div className="text-center py-12 text-monitor-muted">
            <div className="text-2xl mb-2">...</div>
            <div className="text-sm">Waiting for events</div>
          </div>
        ) : (
          <div className="max-h-[calc(100vh-16rem)] overflow-y-auto">
            {events.map((event, i) => (
              <TransactionCard key={`${event.type}-${i}`} event={event} />
            ))}
          </div>
        )}
      </div>

      {/* Bottom stats bar */}
      {stats && (
        <div className="card flex items-center justify-between text-xs text-monitor-muted">
          <span>24h: {stats.transactions24h.toLocaleString()} txns</span>
          <span>{stats.creditsVolume24h.toLocaleString()} credits</span>
          <span>{stats.networkFeeRevenue24h.toLocaleString()} fees</span>
          <span>
            {stats.avgTransactionDurationMs > 0
              ? `avg ${(stats.avgTransactionDurationMs / 1000).toFixed(1)}s`
              : '--'}
          </span>
        </div>
      )}
    </div>
  );
}
