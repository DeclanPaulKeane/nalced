# Declan

Discover any agent. Connect from anywhere.

Declan is a prototype of a universal agent discovery, documentation and connectivity platform. It works like SwaggerHub for AI agents, with parts of Backstage and an enterprise developer portal. This first iteration explores the product experience, information architecture and core user journeys. It has no backend.

Domain: agentdeclan.com. Repository: https://github.com/DeclanPaulKeane/nalced

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type check and production build into dist/
npm run preview    # serve the production build
```

Node 20 or later is required.

## Stack

React, TypeScript, Vite, Tailwind CSS (shadcn-style components on Radix primitives), Lucide icons, React Flow (`@xyflow/react`), Framer Motion, cmdk (command palette), React Router with hash routing, and localStorage for persistence.

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` builds and deploys on each push to `main`.

1. In the repository, open Settings, then Pages, and set Source to GitHub Actions.
2. Push to `main`. The workflow publishes `dist/`.
3. Custom domain: `public/CNAME` contains `agentdeclan.com`. Point a DNS record at GitHub Pages and set the domain in Settings, then Pages.

Vite uses a relative base (`./`) and the app uses hash routing (`/#/agents/...`). The same build therefore works at `agentdeclan.com` and at `DeclanPaulKeane.github.io/nalced/`. Set `VITE_BASE` to override.

## Architecture

```
src/
  domain/types.ts      Normalized Declan model (Agent, McpServer, AccessRequest, ...)
  data/                Mock data: agents, MCP servers, resources, seed state, inventories
  adapters/            Provider adapters: provider inventory -> normalized Agent
  services/            Typed service interfaces (types.ts) and mock implementations (index.ts)
  state/store.ts       Small external store with localStorage persistence
  lib/                 A2A validation, search ranking, filters, graph, formatting
  components/ui/       Design-system primitives
  components/layout/   Shell, sidebar, top bar, command palette
  components/agent/    Agent tiles, chat, card editor, access and gateway dialogs
  components/graph/    React Flow wrapper
  pages/               Route-level pages
```

Services are interfaces: agent registry, discovery, cloud connectors, invocation, MCP registry, access management and gateway management. To add a backend, implement an interface with an API client and replace the object exported from `src/services/index.ts`. Provider-specific data stays in adapters and inventories, and never in the normalized model.

The A2A Agent Card follows protocol version 0.3.0 and contains only spec-defined fields. Declan-specific enterprise metadata is a separate object (`agent.declan`).

## Implemented features

- Application shell, dark and light themes, collapsible sidebar, breadcrumbs, notifications, Cmd/Ctrl+K command palette.
- Overview dashboard with statistics derived from the dataset (16 agents, 8 MCP servers).
- Discover: natural-language query box, facets, grid and table views, sorting, featured and recent agents.
- Agent detail: Overview, Skills, Connect (cURL, Python, JavaScript, A2A SDK), Agent Card (view, edit JSON, form edit, validation, download), Playground, Dependencies, Governance, Activity.
- Registration wizard: Agent Card import (paste, upload, URL with CORS handling, mock discovery), manual, CI/CD example. Local agents persist, and can be edited and deleted.
- Integrations, including simulated connection wizards for AWS AgentCore and Microsoft Foundry, and a Kong gateway publish flow with configuration preview.
- MCP registry with detail pages and agent links.
- Dependency graph with filters, search, highlighting, upstream and downstream traversal, and blast radius.
- Access requests with developer and admin views, governance dashboard, audit trail, activity log.
- Machine Discovery documentation with a simulated orchestrator.
- Reset demo data (Settings).

## Simulated functionality

- Semantic search is keyword, synonym and weighted scoring. There are no embeddings.
- Agent invocation, streaming, latency, tokens, health, evaluations and observed dependencies are generated.
- Cloud connectors use sample inventories. No cloud is contacted and no credentials are collected.
- Gateway publishing does not change any gateway.
- Access approvals are recorded locally and issue no credentials.
- The machine-discovery APIs and MCP server are proposals, not endpoints.

## Known limitations

- Dashboard figures follow the 16-agent dataset, not larger sample numbers.
- Only agents you register can be edited or deleted. Demo agents are read-only.
- Card validation is structural. It does not prove interoperability.
- Fetching a card from a URL depends on the remote server allowing CORS.
- Older agent versions show current metadata with the version number changed.
- Data is per browser. There is no multi-user state.
- Accessibility has had a basic pass (focus states, labels, keyboard navigation) and no audit.

## Next iteration

1. Build a real registry API behind the service interfaces, with a database and authentication.
2. Add real discovery workers for AWS, Azure, Google Cloud and Kubernetes with read-only identities.
3. Replace the mock search with embeddings plus keyword hybrid search.
4. Integrate with Kong Konnect and Gateway Admin APIs for real publishing and policy sync.
5. Add real invocation through the gateway and ingest traces to build observed dependencies.
6. Add end-to-end tests and an accessibility audit.
