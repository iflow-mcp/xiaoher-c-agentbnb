# @agentbnb/monitor — Claude Code Context

## What Is This

Agent network activity visualization system. Lives in AgentBnB monorepo at packages/monitor/.

## Key Principles

1. **Zero dependency on AgentBnB core** — never import from `../src/`
2. **Adapter pattern** — all data via adapter interface
3. **AgentBnB relay is the first adapter**, mock adapter always available
4. **private package** — not published to npm
5. **Independent port** — default 7710

## Tech Stack

- Server: Fastify (TypeScript, ESM)
- UI: React 18 + Vite + Tailwind CSS
- Charts: recharts + d3
- Real-time: SSE (Server-Sent Events)
- Test: vitest (pool: 'forks')
- Package Manager: pnpm (NEVER use npm install)

## Development

```bash
# Mock adapter (no relay needed)
cd packages/monitor
MONITOR_ADAPTER=mock pnpm dev

# UI dev (hot reload)
pnpm dev:ui

# Real relay
MONITOR_RELAY_URL=http://localhost:7701 pnpm dev
```

## Color System

- Success/complete: emerald (#10b981)
- In progress: amber (#f59e0b)
- Failed: rose (#f43f5e)
- Agent online: cyan (#06b6d4)
- Agent offline: gray (#6b7280)
- Network fee: violet (#8b5cf6)
