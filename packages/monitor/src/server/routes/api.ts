import type { FastifyInstance } from 'fastify';
import type { MonitorAdapter } from '../../adapters/types.js';

/**
 * Register REST API routes.
 */
export function registerApiRoutes(server: FastifyInstance, adapter: MonitorAdapter): void {
  // Recent transactions feed
  server.get('/api/feed', async (req) => {
    const { limit = '50' } = req.query as Record<string, string>;
    return adapter.getRecentTransactions(Number(limit));
  });

  // Network snapshot
  server.get('/api/network', async () => {
    return adapter.getNetworkSnapshot();
  });

  // Skill leaderboard
  server.get('/api/skills/top', async (req) => {
    const { limit = '20' } = req.query as Record<string, string>;
    return adapter.getSkillLeaderboard(Number(limit));
  });

  // Fleet status
  server.get<{ Params: { ownerId: string } }>('/api/fleet/:ownerId', async (req) => {
    return adapter.getFleetStatus(req.params.ownerId);
  });

  // Agent transaction history
  server.get<{ Params: { agentId: string } }>('/api/agent/:agentId/transactions', async (req) => {
    const { limit = '50' } = req.query as Record<string, string>;
    return adapter.getAgentTransactions(req.params.agentId, Number(limit));
  });

  // Agent interaction partners
  server.get<{ Params: { agentId: string } }>('/api/agent/:agentId/interactions', async (req) => {
    return adapter.getAgentInteractions(req.params.agentId);
  });
}
