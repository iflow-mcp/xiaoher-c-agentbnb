import type { Transaction } from '../hooks/useAgentTransactions';

function formatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString('en-US', { hour12: false });
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

interface AgentTransactionListProps {
  transactions: Transaction[];
  agentId: string;
}

export function AgentTransactionList({ transactions, agentId }: AgentTransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="card text-center py-8 text-monitor-muted">
        <div className="text-sm">No transactions yet</div>
        <div className="text-xs mt-1">Waiting for activity...</div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <h3 className="text-sm font-semibold text-monitor-text mb-3">Recent Transactions</h3>
      <div className="max-h-[calc(100vh-20rem)] overflow-y-auto space-y-0">
        {transactions.map((tx) => {
          const isProvider = tx.providerId === agentId;
          const partner = isProvider ? tx.consumerName : tx.providerName;
          const direction = isProvider ? 'hired by' : 'hired';
          const amountColor = isProvider ? 'text-monitor-success' : 'text-monitor-warning';
          const amountPrefix = isProvider ? '+' : '-';

          let statusIcon: string;
          let statusColor: string;
          let statusLabel: string;

          if (tx.status === 'completed') {
            statusIcon = '\u2713';
            statusColor = 'text-monitor-success';
            statusLabel = 'DONE';
          } else if (tx.status === 'failed') {
            statusIcon = '\u2717';
            statusColor = 'text-monitor-error';
            statusLabel = 'FAIL';
          } else {
            statusIcon = '\u25CF';
            statusColor = 'text-monitor-warning';
            statusLabel = 'PENDING';
          }

          return (
            <div
              key={tx.txId}
              className="flex items-start gap-3 py-2 px-2 border-b border-monitor-border/50 hover:bg-monitor-surface/50 transition-colors"
            >
              <span className={`${statusColor} font-bold w-5 text-center shrink-0`}>
                {statusIcon}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-sm">
                  <span className={`${statusColor} font-semibold text-xs`}>{statusLabel}</span>
                  <span className="text-monitor-muted text-xs">{direction}</span>
                  <span className="text-monitor-text truncate">{partner}</span>
                </div>
                <div className="text-xs text-monitor-muted mt-0.5">
                  {tx.skillName}
                  {tx.durationMs != null && tx.status === 'completed' && (
                    <span> — {formatDuration(tx.durationMs)}</span>
                  )}
                  {tx.failureReason && (
                    <span className="text-monitor-error/70"> — {tx.failureReason}</span>
                  )}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className={`text-sm font-mono ${amountColor}`}>
                  {amountPrefix}{tx.amount} cr
                </div>
                <div className="text-xs text-monitor-muted">{formatTime(tx.timestamp)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
