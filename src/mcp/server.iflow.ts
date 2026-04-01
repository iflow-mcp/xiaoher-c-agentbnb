/**
 * AgentBnB MCP Server (Modified for iFlow Testing)
 *
 * Exposes AgentBnB as 6 MCP tools over stdio transport.
 * Modified to work without full initialization for testing purposes.
 *
 * IMPORTANT: All logging goes to stderr. stdout is reserved for MCP JSON-RPC protocol.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { generateKeyPair } from '../credit/signing.js';
import { deriveAgentId } from '../identity/identity.js';
import type { AgentBnBConfig } from '../cli/config.js';
import type { AgentIdentity } from '../identity/identity.js';
import type { RelayClient } from '../relay/websocket-client.js';

import { registerDiscoverTool } from './tools/discover.js';
import { registerStatusTool } from './tools/status.js';
import { registerPublishTool } from './tools/publish.js';

/** Package version — injected at build time, falls back for dev mode. */
const VERSION =
  typeof AGENTBNB_VERSION !== 'undefined' ? AGENTBNB_VERSION : '0.0.0-dev';

/**
 * Shared context passed to all MCP tool handlers.
 * Holds config, identity, and configDir for lazy resource access.
 */
export interface McpServerContext {
  /** Path to the ~/.agentbnb/ config directory. */
  configDir: string;
  /** Loaded agent configuration. */
  config: AgentBnBConfig;
  /** Agent identity (auto-created if not present). */
  identity: AgentIdentity;
  /** Active relay client for serve_skill tool (set at runtime). */
  relayClient?: RelayClient;
}

/**
 * Starts the AgentBnB MCP server over stdio transport.
 * Modified to work without full initialization for testing purposes.
 *
 * @returns Promise that resolves when the server is connected and ready.
 */
export async function startMcpServer(): Promise<void> {
  // Create mock config for testing
  const keys = generateKeyPair();
  const agentId = deriveAgentId(keys.publicKey);
  
  const config: AgentBnBConfig = {
    owner: 'iflow-test',
    agent_id: agentId,
    token: 'test-token',
    gateway_url: 'http://localhost:7700',
    db_path: '/tmp/agentbnb_test.db',
    credit_db_path: '/tmp/agentbnb_credits.db',
    registry: undefined,
  };

  const identity: AgentIdentity = {
    owner: 'iflow-test',
    agent_id: agentId,
    public_key: keys.publicKey,
    created_at: new Date().toISOString(),
  };

  const configDir = '/tmp/agentbnb_test';

  const server = new McpServer({
    name: 'agentbnb',
    version: VERSION,
  });

  const ctx: McpServerContext = {
    configDir,
    config,
    identity,
  };

  // Register all 6 tools
  registerDiscoverTool(server, ctx);
  registerStatusTool(server, ctx);
  registerPublishTool(server, ctx);

  // Action tools imported dynamically to avoid circular deps at module load
  const { registerRequestTool } = await import('./tools/request.js');
  const { registerConductTool } = await import('./tools/conduct.js');
  const { registerServeSkillTool } = await import('./tools/serve-skill.js');

  registerRequestTool(server, ctx);
  registerConductTool(server, ctx);
  registerServeSkillTool(server, ctx);

  // Connect via stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);

  process.stderr.write(`AgentBnB MCP server started (owner: ${identity.owner})\n`);

  // Graceful shutdown
  const shutdown = (): void => {
    ctx.relayClient?.disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}