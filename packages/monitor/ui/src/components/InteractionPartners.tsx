import { Link } from 'react-router-dom';
import type { AgentInteraction } from '../hooks/useAgentInteractions';

interface InteractionPartnersProps {
  interactions: AgentInteraction[];
}

export function InteractionPartners({ interactions }: InteractionPartnersProps) {
  if (interactions.length === 0) {
    return (
      <div className="card text-center py-8 text-monitor-muted">
        <div className="text-sm">No interactions yet</div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <h3 className="text-sm font-semibold text-monitor-text mb-3">Interaction Partners</h3>
      <div className="max-h-[calc(100vh-20rem)] overflow-y-auto space-y-2">
        {interactions.map((partner) => (
          <Link
            key={`${partner.agentId}-${partner.direction}`}
            to={`/agent/${partner.agentId}`}
            className="block p-2 rounded border border-monitor-border/50 hover:border-monitor-info/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-monitor-text font-medium">
                  {partner.agentName}
                </span>
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                    partner.direction === 'hired_by'
                      ? 'bg-monitor-success/10 text-monitor-success'
                      : 'bg-monitor-warning/10 text-monitor-warning'
                  }`}
                >
                  {partner.direction === 'hired_by' ? 'HIRED BY' : 'HIRED'}
                </span>
              </div>
              <span className="text-xs text-monitor-muted">
                {partner.transactionCount} txns
              </span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <div className="flex flex-wrap gap-1">
                {partner.skills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[10px] text-monitor-info bg-monitor-info/10 px-1 rounded"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              <span
                className={`text-xs font-mono ${
                  partner.direction === 'hired_by' ? 'text-monitor-success' : 'text-monitor-warning'
                }`}
              >
                {partner.direction === 'hired_by' ? '+' : '-'}{partner.totalCredits} cr
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
