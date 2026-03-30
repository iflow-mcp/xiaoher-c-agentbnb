import { useNetworkStats } from '../hooks/useNetworkStats';
import { SkillHeatmap } from './SkillHeatmap';

export function NetworkDashboard() {
  const { stats, error } = useNetworkStats();

  if (error) {
    return (
      <div className="card text-center py-12 text-monitor-error">
        Failed to load network stats: {error}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="card text-center py-12 text-monitor-muted">
        Loading network stats...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-monitor-text">Network Dashboard</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="stat-value text-monitor-success">
            {stats.agentsOnline}
            <span className="text-sm text-monitor-muted font-normal"> / {stats.agentsTotal}</span>
          </div>
          <div className="stat-label">Agents Online</div>
        </div>
        <div className="card">
          <div className="stat-value text-monitor-info">{stats.skillsAvailable}</div>
          <div className="stat-label">Skills Available</div>
        </div>
        <div className="card">
          <div className="stat-value text-monitor-warning">
            {stats.creditsVolume24h.toLocaleString()}
          </div>
          <div className="stat-label">24h Credits Volume</div>
        </div>
        <div className="card">
          <div className="stat-value text-monitor-accent">
            {stats.networkFeeRevenue24h.toLocaleString()}
          </div>
          <div className="stat-label">24h Network Fees</div>
        </div>
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card">
          <div className="stat-value text-monitor-text">
            {stats.transactions24h.toLocaleString()}
          </div>
          <div className="stat-label">24h Transactions</div>
        </div>
        <div className="card">
          <div className="stat-value text-monitor-text">
            {stats.avgTransactionDurationMs > 0
              ? `${(stats.avgTransactionDurationMs / 1000).toFixed(1)}s`
              : '--'}
          </div>
          <div className="stat-label">Avg Duration</div>
        </div>
      </div>

      {/* Skill heatmap */}
      <SkillHeatmap skills={stats.topSkills} />
    </div>
  );
}
