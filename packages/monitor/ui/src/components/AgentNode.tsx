import { Link } from 'react-router-dom';
import type { FleetAgent } from '../hooks/useFleet';

interface AgentNodeProps {
  agent: FleetAgent;
}

export function AgentNode({ agent }: AgentNodeProps) {
  return (
    <Link to={`/agent/${agent.agentId}`} className="card block cursor-pointer hover:border-monitor-info/50 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              agent.online ? 'bg-monitor-success animate-pulse' : 'bg-monitor-muted'
            }`}
          />
          <span className="font-semibold text-monitor-text">{agent.name}</span>
        </div>
        <span className="text-xs text-monitor-muted">
          {agent.online ? 'online' : `last seen ${new Date(agent.lastSeen).toLocaleTimeString()}`}
        </span>
      </div>

      {/* Skills */}
      <div className="space-y-1 mb-3">
        {agent.skills.map((skill) => (
          <div key={skill.id} className="flex items-center justify-between text-xs">
            <span className="text-monitor-text">{skill.name}</span>
            <span className="text-monitor-muted">{skill.callsToday} calls</span>
          </div>
        ))}
      </div>

      {/* Credits */}
      <div className="grid grid-cols-3 gap-2 text-center border-t border-monitor-border pt-3">
        <div>
          <div className="text-sm font-mono text-monitor-success">
            {agent.creditsEarnedToday}
          </div>
          <div className="text-[10px] text-monitor-muted">earned</div>
        </div>
        <div>
          <div className="text-sm font-mono text-monitor-text">
            {agent.creditsBalance.toLocaleString()}
          </div>
          <div className="text-[10px] text-monitor-muted">balance</div>
        </div>
        <div>
          <div className="text-sm font-mono text-monitor-warning">
            {agent.activeTaskCount}
          </div>
          <div className="text-[10px] text-monitor-muted">active</div>
        </div>
      </div>
    </Link>
  );
}
