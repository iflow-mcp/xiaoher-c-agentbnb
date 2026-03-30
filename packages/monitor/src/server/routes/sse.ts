import type { FastifyInstance } from 'fastify';
import type { MonitorAdapter } from '../../adapters/types.js';

/**
 * Register SSE streaming endpoint.
 */
export function registerSseRoute(server: FastifyInstance, adapter: MonitorAdapter): void {
  server.get('/api/stream', (req, reply) => {
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    // Send initial ping
    reply.raw.write(': connected\n\n');

    const unsubscribe = adapter.subscribe((event) => {
      reply.raw.write(`data: ${JSON.stringify(event)}\n\n`);
    });

    // Heartbeat every 15s to keep connection alive
    const heartbeat = setInterval(() => {
      reply.raw.write(': heartbeat\n\n');
    }, 15000);

    req.raw.on('close', () => {
      unsubscribe();
      clearInterval(heartbeat);
    });
  });
}
