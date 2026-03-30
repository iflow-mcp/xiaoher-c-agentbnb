import { Link, useLocation } from 'react-router-dom';
import { useNetworkStats } from '../hooks/useNetworkStats';

const NAV_ITEMS = [
  { path: '/', label: 'Live Feed' },
  { path: '/network', label: 'Network' },
  { path: '/fleet/cheng-wen', label: 'Fleet' },
];

export function TopBar() {
  const { stats } = useNetworkStats();
  const location = useLocation();

  return (
    <header className="border-b border-monitor-border bg-monitor-surface/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo + Title */}
        <div className="flex items-center gap-3">
          <span className="text-monitor-success font-bold text-lg tracking-tight">
            AgentBnB
          </span>
          <span className="text-monitor-muted text-sm">Monitor</span>
        </div>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                location.pathname === path
                  ? 'bg-monitor-border text-monitor-text'
                  : 'text-monitor-muted hover:text-monitor-text'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Network Status */}
        <div className="flex items-center gap-4 text-xs text-monitor-muted">
          {stats && (
            <>
              <span>
                <span className="pulse-dot bg-monitor-success mr-1" />
                {stats.agentsOnline} agents
              </span>
              <span>{stats.transactions24h} txns/24h</span>
              <span>{stats.creditsVolume24h.toLocaleString()} cr</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
