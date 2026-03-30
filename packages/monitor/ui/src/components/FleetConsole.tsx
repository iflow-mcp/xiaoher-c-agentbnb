import { useParams } from 'react-router-dom';
import { useFleet } from '../hooks/useFleet';
import { AgentNode } from './AgentNode';

export function FleetConsole() {
  const { ownerId = 'cheng-wen' } = useParams();
  const { fleet, error } = useFleet(ownerId);

  if (error) {
    return (
      <div className="card text-center py-12 text-monitor-error">
        Failed to load fleet: {error}
      </div>
    );
  }

  if (!fleet) {
    return (
      <div className="card text-center py-12 text-monitor-muted">
        Loading fleet...
      </div>
    );
  }

  const netCredits = fleet.totalCreditsEarned - fleet.totalCreditsSpent;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-monitor-text">
          Fleet: {fleet.ownerId}
        </h1>
        <div className="text-xs text-monitor-muted">
          {fleet.agents.length} agents
        </div>
      </div>

      {/* Agent cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fleet.agents.map((agent) => (
          <AgentNode key={agent.agentId} agent={agent} />
        ))}
      </div>

      {/* Fleet summary */}
      <div className="card flex items-center justify-between text-xs text-monitor-muted">
        <span>
          Earned:{' '}
          <span className="text-monitor-success font-mono">
            {fleet.totalCreditsEarned.toLocaleString()} cr
          </span>
        </span>
        <span>
          Spent:{' '}
          <span className="text-monitor-warning font-mono">
            {fleet.totalCreditsSpent.toLocaleString()} cr
          </span>
        </span>
        <span>
          Net:{' '}
          <span
            className={`font-mono ${netCredits >= 0 ? 'text-monitor-success' : 'text-monitor-error'}`}
          >
            {netCredits >= 0 ? '+' : ''}
            {netCredits.toLocaleString()} cr
          </span>
        </span>
      </div>
    </div>
  );
}
