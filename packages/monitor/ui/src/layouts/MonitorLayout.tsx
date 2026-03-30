import type { ReactNode } from 'react';
import { TopBar } from '../components/TopBar';

export function MonitorLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-monitor-bg flex flex-col">
      <TopBar />
      <main className="flex-1 p-4 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
