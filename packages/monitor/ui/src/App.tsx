import { Routes, Route } from 'react-router-dom';
import { MonitorLayout } from './layouts/MonitorLayout';
import { LiveFeed } from './components/LiveFeed';
import { NetworkDashboard } from './components/NetworkDashboard';
import { FleetConsole } from './components/FleetConsole';
import { AgentDetail } from './components/AgentDetail';

export function App() {
  return (
    <MonitorLayout>
      <Routes>
        <Route path="/" element={<LiveFeed />} />
        <Route path="/network" element={<NetworkDashboard />} />
        <Route path="/fleet/:ownerId" element={<FleetConsole />} />
        <Route path="/agent/:agentId" element={<AgentDetail />} />
      </Routes>
    </MonitorLayout>
  );
}
