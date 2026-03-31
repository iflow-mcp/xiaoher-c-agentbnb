import { useParams, Link } from 'react-router-dom';
import { useAgentTransactions } from '../hooks/useAgentTransactions';
import { useAgentInteractions } from '../hooks/useAgentInteractions';
import { AgentTransactionList } from './AgentTransactionList';
import { InteractionPartners } from './InteractionPartners';

export function AgentDetail() {
  const { agentId = '' } = useParams();
  const { transactions, error: txError } = useAgentTransactions(agentId);
  const { interactions, error: intError } = useAgentInteractions(agentId);

  // Derive agent name from first transaction
  const agentName = transactions?.[0]
    ? transactions[0].consumerId === agentId
      ? transactions[0].consumerName
      : transactions[0].providerName
    : agentId;

  // Compute summary from transactions
  const earned = (transactions ?? [])
    .filter((t) => t.providerId === agentId)
    .reduce((s, t) => s + t.amount, 0);
  const spent = (transactions ?? [])
    .filter((t) => t.consumerId === agentId)
    .reduce((s, t) => s + t.amount, 0);
  const txCount = transactions?.length ?? 0;
  const net = earned - spent;

  const error = txError || intError;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/fleet/cheng-wen"
          className="text-monitor-muted hover:text-monitor-text text-sm transition-colors"
        >
          &larr; Fleet
        </Link>
        <h1 className="text-lg font-semibold text-monitor-text">{agentName}</h1>
        <span className="text-xs text-monitor-muted font-mono">{agentId}</span>
      </div>

      {error && (
        <div className="card text-monitor-error text-sm">Error: {error}</div>
      )}

      {/* Summary bar */}
      <div className="card flex items-center justify-between text-xs">
        <span>
          Earned:{' '}
          <span className="text-monitor-success font-mono">{earned.toLocaleString()} cr</span>
        </span>
        <span>
          Spent:{' '}
          <span className="text-monitor-warning font-mono">{spent.toLocaleString()} cr</span>
        </span>
        <span>
          Net:{' '}
          <span className={`font-mono ${net >= 0 ? 'text-monitor-success' : 'text-monitor-error'}`}>
            {net >= 0 ? '+' : ''}{net.toLocaleString()} cr
          </span>
        </span>
        <span className="text-monitor-muted">{txCount} txns</span>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3">
          {transactions ? (
            <AgentTransactionList transactions={transactions} agentId={agentId} />
          ) : (
            <div className="card text-center py-8 text-monitor-muted">Loading transactions...</div>
          )}
        </div>
        <div className="lg:col-span-2">
          {interactions ? (
            <InteractionPartners interactions={interactions} />
          ) : (
            <div className="card text-center py-8 text-monitor-muted">Loading interactions...</div>
          )}
        </div>
      </div>
    </div>
  );
}
