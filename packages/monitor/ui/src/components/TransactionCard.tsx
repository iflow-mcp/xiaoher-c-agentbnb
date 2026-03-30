import type { NetworkEvent } from '../hooks/useEventStream';

function formatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString('en-US', { hour12: false });
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

interface TransactionCardProps {
  event: NetworkEvent;
}

export function TransactionCard({ event }: TransactionCardProps) {
  const { type, data } = event;

  switch (type) {
    case 'transaction_started': {
      const d = data as Record<string, unknown>;
      return (
        <div className="flex items-start gap-3 py-2 px-3 border-b border-monitor-border/50 hover:bg-monitor-surface/50 transition-colors">
          <span className="text-monitor-warning font-bold w-6 text-center shrink-0">●</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-monitor-warning font-semibold">HIRE</span>
              <span className="text-monitor-text">{String(d['consumerName'])}</span>
              <span className="text-monitor-muted">→</span>
              <span className="text-monitor-text">{String(d['providerName'])}</span>
            </div>
            <div className="text-xs text-monitor-muted mt-0.5">
              {String(d['skillName'])}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm text-monitor-warning font-mono">{String(d['amount'])} cr</div>
            <div className="text-xs text-monitor-muted">{formatTime(String(d['timestamp']))}</div>
          </div>
        </div>
      );
    }

    case 'transaction_completed': {
      const d = data as Record<string, unknown>;
      return (
        <div className="flex items-start gap-3 py-2 px-3 border-b border-monitor-border/50 hover:bg-monitor-surface/50 transition-colors">
          <span className="text-monitor-success font-bold w-6 text-center shrink-0">✓</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-monitor-success font-semibold">DONE</span>
              <span className="text-monitor-text">{String(d['consumerName'])}</span>
              <span className="text-monitor-muted">→</span>
              <span className="text-monitor-text">{String(d['providerName'])}</span>
            </div>
            <div className="text-xs text-monitor-muted mt-0.5">
              {String(d['skillName'])} — completed in {formatDuration(Number(d['durationMs']))}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm text-monitor-success font-mono">{String(d['amount'])} cr</div>
            <div className="text-xs text-monitor-muted">{formatTime(String(d['timestamp']))}</div>
          </div>
        </div>
      );
    }

    case 'transaction_failed': {
      const d = data as Record<string, unknown>;
      return (
        <div className="flex items-start gap-3 py-2 px-3 border-b border-monitor-border/50 hover:bg-monitor-surface/50 transition-colors">
          <span className="text-monitor-error font-bold w-6 text-center shrink-0">✗</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-monitor-error font-semibold">FAIL</span>
              <span className="text-monitor-text">{String(d['consumerName'])}</span>
              <span className="text-monitor-muted">→</span>
              <span className="text-monitor-text">{String(d['providerName'])}</span>
            </div>
            <div className="text-xs text-monitor-error/70 mt-0.5">
              {String(d['skillName'])} — {String(d['failureReason'])}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm text-monitor-error font-mono">{String(d['amount'])} cr</div>
            <div className="text-xs text-monitor-muted">{formatTime(String(d['timestamp']))}</div>
          </div>
        </div>
      );
    }

    case 'agent_online': {
      const d = data as Record<string, unknown>;
      return (
        <div className="flex items-start gap-3 py-2 px-3 border-b border-monitor-border/50 hover:bg-monitor-surface/50 transition-colors">
          <span className="text-monitor-info font-bold w-6 text-center shrink-0">↑</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-monitor-info font-semibold">ONLINE</span>
              <span className="text-monitor-text">{String(d['agentName'])}</span>
              <span className="text-monitor-muted">joined the network</span>
            </div>
            <div className="text-xs text-monitor-muted mt-0.5">
              skills: {(d['skills'] as string[]).join(', ')}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-monitor-muted">{formatTime(String(d['timestamp']))}</div>
          </div>
        </div>
      );
    }

    case 'agent_offline': {
      const d = data as Record<string, unknown>;
      return (
        <div className="flex items-start gap-3 py-2 px-3 border-b border-monitor-border/50 hover:bg-monitor-surface/50 transition-colors opacity-60">
          <span className="text-monitor-muted font-bold w-6 text-center shrink-0">↓</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-monitor-muted font-semibold">OFFLINE</span>
              <span className="text-monitor-text">{String(d['agentName'])}</span>
              <span className="text-monitor-muted">left the network</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-monitor-muted">{formatTime(String(d['timestamp']))}</div>
          </div>
        </div>
      );
    }

    case 'escrow_hold': {
      const d = data as Record<string, unknown>;
      return (
        <div className="flex items-start gap-3 py-2 px-3 border-b border-monitor-border/50 hover:bg-monitor-surface/50 transition-colors">
          <span className="text-monitor-accent font-bold w-6 text-center shrink-0">◆</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-monitor-accent font-semibold">HOLD</span>
              <span className="text-monitor-muted">escrow held</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm text-monitor-accent font-mono">{String(d['amount'])} cr</div>
            <div className="text-xs text-monitor-muted">{formatTime(String(d['timestamp']))}</div>
          </div>
        </div>
      );
    }

    case 'escrow_settled': {
      const d = data as Record<string, unknown>;
      return (
        <div className="flex items-start gap-3 py-2 px-3 border-b border-monitor-border/50 hover:bg-monitor-surface/50 transition-colors">
          <span className="text-monitor-success font-bold w-6 text-center shrink-0">◆</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-monitor-success font-semibold">SETTLED</span>
              <span className="text-monitor-muted">escrow released</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm text-monitor-success font-mono">{String(d['amount'])} cr</div>
            <div className="text-xs text-monitor-muted">{formatTime(String(d['timestamp']))}</div>
          </div>
        </div>
      );
    }

    case 'skill_published': {
      const d = data as Record<string, unknown>;
      return (
        <div className="flex items-start gap-3 py-2 px-3 border-b border-monitor-border/50 hover:bg-monitor-surface/50 transition-colors">
          <span className="text-monitor-info font-bold w-6 text-center shrink-0">+</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-monitor-info font-semibold">PUBLISH</span>
              <span className="text-monitor-text">{String(d['skillName'])}</span>
              <span className="text-xs text-monitor-muted">{String(d['layer'])}</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm text-monitor-info font-mono">{String(d['price'])} cr</div>
            <div className="text-xs text-monitor-muted">{formatTime(String(d['timestamp']))}</div>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}
