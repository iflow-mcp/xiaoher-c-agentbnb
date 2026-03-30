import Fastify from 'fastify';
import cors from '@fastify/cors';
import { createAdapter } from '../adapters/index.js';
import { registerApiRoutes } from './routes/api.js';
import { registerSseRoute } from './routes/sse.js';

const PORT = parseInt(process.env['MONITOR_PORT'] ?? '7710');
const ADAPTER = process.env['MONITOR_ADAPTER'] ?? 'agentbnb';
const RELAY_URL = process.env['MONITOR_RELAY_URL'] ?? 'https://agentbnb.fly.dev';

async function main(): Promise<void> {
  const adapter = createAdapter(ADAPTER, { relayUrl: RELAY_URL });
  await adapter.connect();

  const server = Fastify({ logger: true });

  await server.register(cors, { origin: true });

  registerApiRoutes(server, adapter);
  registerSseRoute(server, adapter);

  // Static files for built UI (production)
  try {
    const staticPlugin = await import('@fastify/static');
    const { fileURLToPath } = await import('node:url');
    const { dirname, join } = await import('node:path');
    const currentDir = dirname(fileURLToPath(import.meta.url));
    const uiDist = join(currentDir, '../../ui/dist');

    await server.register(staticPlugin.default, {
      root: uiDist,
      prefix: '/',
      decorateReply: false,
    });
  } catch {
    server.log.info('UI dist not found — serving API only');
  }

  await server.listen({ port: PORT, host: '0.0.0.0' });
  console.log(`Monitor running on http://localhost:${PORT} [adapter=${ADAPTER}]`);

  // Graceful shutdown
  const shutdown = async (): Promise<void> => {
    await adapter.disconnect();
    await server.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Monitor failed to start:', err);
  process.exit(1);
});
