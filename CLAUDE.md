# Build Declan Atlas — The Universal Agent Developer Portal

## 1. Product vision

Build a high-fidelity, interactive frontend prototype of a product called **Atlas**, developed by a company called **Declan**.

Atlas is a universal agent discovery, documentation and connectivity platform for enterprises.

Think of it as SwaggerHub for AI agents, combined with elements of Backstage, Postman and an enterprise developer portal.

The platform enables developers and AI agents to discover, understand, evaluate and securely connect to AI agents, irrespective of their underlying cloud provider, framework or runtime.

The core positioning is:

**Discover any agent. Connect from anywhere.**

The objective of this first iteration is to explore the product experience, information architecture, visual identity and core user journeys. It is not intended to be a production-ready backend.

## 2. Technical requirements

Build a fully functional frontend application that can be deployed directly to GitHub Pages.

Use:

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide icons
- React Flow for dependency visualization
- Framer Motion for subtle transitions where appropriate
- LocalStorage for persistence
- Hash-based routing for GitHub Pages compatibility

Use realistic mock data and simulated integrations.

Do not require a backend, database, API keys, cloud credentials or paid external services.

Configure Vite to support GitHub Pages repository subpaths. Include a GitHub Actions workflow that builds and deploys the application to GitHub Pages.

Provide a comprehensive README covering local development, architecture and deployment.

The application should run with:

```bash
npm install
npm run dev
```

And build with:

```bash
npm run build
```

## 3. Visual design direction

The visual quality is extremely important. Treat this as a premium enterprise developer product, not a generic dashboard template.

Take inspiration from:

- Linear — visual precision, navigation and interactions
- Vercel — typography, minimalism and developer experience
- Stripe — information hierarchy and enterprise credibility
- Mintlify — documentation experience
- SwaggerHub — API discovery and documentation
- Raycast — command palette and search experience

Design principles:

- Clean, sophisticated and minimal.
- Dark mode by default, with a fully supported light mode.
- Near-black or charcoal backgrounds.
- Restrained indigo or electric blue accent colour.
- Subtle borders and layered surfaces.
- Excellent typography using Geist or Inter.
- Monospace typography for code, endpoints and technical metadata.
- Generous but purposeful whitespace.
- Consistent spacing and alignment.
- Small, tasteful animations.
- High information density without visual clutter.
- Desktop-first, with responsive tablet and mobile layouts.
- Accessible contrast and keyboard navigation.

Avoid excessive gradients, oversized headings, glassmorphism, neon effects, unnecessary illustrations and repetitive card-heavy layouts.

Create a distinctive minimalist Atlas logo inspired by mapping, navigation, connected nodes or the letter A. Use a simple SVG mark and wordmark.

The application should look like something an established developer infrastructure company would ship.

## 4. Application layout

Create a persistent left-hand navigation sidebar, a top navigation bar and a main content area.

### Sidebar

Organize navigation into the following groups:

**Workspace**
- Overview
- Discover
- Agent Catalog
- MCP Registry

**Development**
- Playground
- Agent Cards
- Dependency Graph

**Management**
- Integrations
- Access Requests
- Governance
- Activity

**Settings**
- Workspace Settings

Include:

- Atlas branding
- Organization switcher
- Collapsible sidebar
- Current user profile
- Environment selector

### Top navigation

Include:

- Breadcrumb navigation
- Global search
- Command palette shortcut
- Notifications
- Theme toggle
- User menu

Implement a functional command palette accessible through Cmd+K or Ctrl+K.

Users should be able to search for agents, MCP servers, pages and common actions.

## 5. Overview dashboard

Create an executive and developer-oriented overview of the agent ecosystem.

Display realistic metrics:

- 48 registered agents
- 36 production agents
- 24 connected MCP servers
- 4 connected platforms
- 12 pending access requests
- 94% healthy agents

Include:

- Recently registered agents
- Recently updated agents
- Popular agent capabilities
- Agent distribution by provider
- Agent health overview
- Recent activity
- Governance and security alerts
- Quick actions for registering an agent or connecting a platform

Avoid making the entire dashboard a collection of identical metric cards. Use a thoughtful combination of tables, charts, compact statistics and activity feeds.

## 6. Agent discovery

This is the flagship experience and should receive the most design attention.

Build a searchable agent discovery page that feels like a combination of an internal developer portal and a modern software marketplace.

Users should be able to search using natural-language queries, for example:

- Find an agent that can analyse financial data.
- Find agents that can investigate Kubernetes incidents.
- Find an agent that can search customer records.
- Find agents that support revenue forecasting.

For this prototype, simulate semantic search using keywords, descriptions, skills, tags and relevance scoring. Do not claim that the search uses a real embedding model.

Support filters for:

- Cloud provider
- Framework
- Protocol
- Environment
- Business domain
- Ownership
- Approval status
- Authentication mechanism
- Health status
- Agent capabilities

Provide both grid and table views.

Each agent listing should show:

- Agent name
- Description
- Provider
- Owner
- Skills
- Protocol
- Version
- Environment
- Health
- Governance status

Include featured agents, recently added agents and capability categories.

Make searching, filtering, sorting and switching views fully functional.

## 7. Agent detail page

Create a rich documentation page for every registered agent.

This should be the equivalent of opening an API specification in SwaggerHub or an API documentation page in Mintlify.

At the top, display:

- Agent icon
- Agent name
- Description
- Version selector
- Provider
- Owner
- Environment
- Health status
- Approval status

Include primary actions:

- Try Agent
- Request Access
- Copy Endpoint
- View Agent Card

Use tabs for the following sections.

### Overview

Display:

- Detailed description
- Business use cases
- Agent capabilities
- Ownership and contact information
- Supported protocols
- Input and output media types
- Deployment information

### Skills

Display each skill with:

- Skill ID
- Name
- Description
- Tags
- Example prompts
- Supported input and output modes
- Try Skill action

### Connect

Display:

- Invocation endpoint
- Protocol and transport
- Authentication requirements
- OAuth scopes where applicable
- Identity provider
- Gateway configuration status
- Connection instructions

Provide syntax-highlighted, copyable code examples for:

- cURL
- Python
- JavaScript
- A2A client SDK

### Agent Card

Display the raw A2A Agent Card as formatted JSON.

Include:

- Syntax highlighting
- Copy JSON
- Download JSON
- Version selection
- Validation status
- Editable mode
- Form-based editing where practical

Use a real, documented A2A Agent Card schema. Explicitly identify the supported protocol version. Do not invent standard A2A fields.

Keep Atlas-specific enterprise metadata separate from the native Agent Card.

### Playground

Provide an interactive chat-style experience for testing the agent.

Include:

- Example prompts
- Conversation history
- Simulated streaming responses
- Task status
- Response artifacts
- Request and response inspection
- Simulated latency
- Simulated token consumption
- Raw protocol payloads

Clearly label all simulated responses and metrics.

### Dependencies

Display an interactive dependency graph showing:

- Upstream agents
- Downstream agents
- MCP servers
- APIs
- Models
- Data sources

Allow users to select nodes and inspect their details.

Distinguish declared dependencies from simulated observed dependencies.

### Governance

Display:

- Approval status
- Data classification
- Authentication requirements
- Allowed environments
- Evaluation results
- Security review status
- Human approval requirements
- Access policies

### Activity

Display:

- Version changes
- Registration events
- Ownership changes
- Access requests
- Configuration changes
- Governance events

## 8. Agent registration

Build a functional multi-step registration wizard.

Support four registration methods:

1. Import an A2A Agent Card.
2. Register an agent manually.
3. Discover an agent through a cloud connector.
4. Register an agent through CI/CD.

For Agent Card import, allow users to:

- Upload a JSON file.
- Paste an Agent Card.
- Enter an Agent Card URL.

Support local JSON import and validation. For URL import, handle CORS and network failures gracefully and provide a clearly labelled mock discovery option.

The wizard should include:

- Agent metadata
- Skills and capabilities
- Endpoint configuration
- Authentication
- Ownership
- Environment
- Governance classification
- Review and registration

Newly registered agents must appear in the catalog and persist across page refreshes.

Allow users to edit and delete locally registered agents.

## 9. Cloud integrations

Create an integrations marketplace with realistic provider-specific experiences.

Include:

- AWS Bedrock AgentCore
- Microsoft Foundry
- Google Vertex AI
- Kubernetes
- GitHub
- Custom A2A endpoints
- Kong Gateway
- Kong Konnect

Each integration should display:

- Connection status
- Discovered agents
- Last synchronization
- Configuration
- Synchronization history
- Supported capabilities

Build a simulated connection wizard for AWS AgentCore.

The flow should demonstrate:

1. Select AWS account and region.
2. Display the recommended read-only IAM integration approach.
3. Simulate connecting the account.
4. Discover available agent runtimes.
5. Select agents to import.
6. Preview discovered metadata.
7. Register selected agents.

Build an equivalent simulated flow for Microsoft Foundry.

Do not collect or store actual cloud credentials.

Make it clear that cloud inventory discovery does not guarantee that an agent supports A2A or exposes a remotely callable endpoint.

Represent native agent interfaces separately from A2A interfaces.

## 10. MCP registry

Create a complementary registry for MCP servers.

Each MCP server should have:

- Name
- Description
- Endpoint
- Transport
- Provider
- Owner
- Available tools
- Resources
- Prompts
- Authentication requirements
- Connected agents
- Governance status

Allow users to search and filter MCP servers and open individual detail pages.

Include realistic examples:

- GitHub
- Salesforce
- Snowflake
- PostgreSQL
- Jira
- Confluence
- Internal Knowledge Base
- Kubernetes Operations

Provide navigation between agents and their MCP dependencies.

## 11. Agent dependency graph

Build an interactive, full-page graph using React Flow.

Visualize relationships between:

- Agents
- MCP servers
- APIs
- LLM providers
- Data sources
- Gateways

Use visually distinct node types.

Include:

- Zoom and pan
- Fit to view
- Search
- Provider filters
- Environment filters
- Dependency highlighting
- Node detail panel
- Upstream and downstream traversal

Demonstrate an enterprise assistant that delegates tasks to financial, sales and infrastructure agents across different platforms.

The graph should help users understand dependencies, reuse opportunities and the potential blast radius of changes.

## 12. Access and governance

Create a simulated enterprise access request workflow.

A developer should be able to:

1. Discover an agent.
2. Review its authentication requirements.
3. Request access.
4. Specify an intended use case.
5. Select requested permissions.
6. Submit the request.
7. Track approval status.

Provide an administrator view where requests can be approved or rejected.

Persist these changes locally.

Create a governance page showing:

- Approved agents
- Unreviewed agents
- Deprecated agents
- Agents with missing ownership
- Agents with missing authentication metadata
- Agents requiring security review

Include a realistic audit trail.

Clearly distinguish catalog governance from actual runtime authorization enforcement.

## 13. Gateway integration

Demonstrate how Atlas could integrate with an existing API or AI gateway rather than requiring customers to deploy a proprietary gateway.

Create a Kong integration experience that shows:

- Discovered agent endpoint
- Gateway-managed endpoint
- Authentication policy
- Rate limiting
- Access control
- Gateway deployment status

Include a simulated Publish to Gateway workflow.

Allow users to preview an illustrative declarative gateway configuration.

Do not make actual gateway configuration changes.

The architectural principle is that Atlas is the discovery and management control plane, while the gateway provides runtime enforcement.

## 14. Machine-driven discovery

Create a dedicated developer documentation section explaining how other agents can programmatically discover agents through Atlas.

Show illustrative API and MCP interfaces for:

- search_agents
- get_agent_details
- get_agent_capabilities
- get_agent_connection
- request_agent_access

Include example request and response payloads.

Demonstrate a simulated orchestrator agent discovering a financial analysis agent and a sales agent, inspecting their capabilities and determining how to connect.

Make it clear that these interfaces are proposed Atlas interfaces and not implemented backend endpoints.

## 15. Mock data

Populate the application with at least 15 realistic agents distributed across multiple providers.

Examples:

- Financial Analysis Agent — AWS AgentCore
- Customer Support Agent — Microsoft Foundry
- Sales Intelligence Agent — Microsoft Foundry
- Infrastructure Operations Agent — Kubernetes
- Security Investigation Agent — AWS AgentCore
- Employee HR Agent — Google Vertex AI
- Procurement Agent — AWS AgentCore
- Contract Review Agent — Microsoft Foundry
- Data Engineering Agent — Kubernetes
- Revenue Forecasting Agent — Google Vertex AI
- Enterprise Research Agent — Custom A2A
- IT Helpdesk Agent — Microsoft Foundry
- Compliance Review Agent — AWS AgentCore
- Product Analytics Agent — Custom A2A
- Enterprise Orchestrator — Kubernetes

Give each agent realistic and distinct metadata, skills, dependencies, ownership, authentication requirements and governance statuses.

Use a mixture of healthy, degraded, deprecated and unreviewed agents.

Include both A2A-compatible and non-A2A agents.

Ensure dashboard statistics are derived from the actual mock dataset, rather than displaying inconsistent hardcoded values.

## 16. Architecture and extensibility

Structure the application so that a real backend can be introduced later without rewriting the frontend.

Separate:

- UI components
- Page components
- Domain models
- Mock data
- Service interfaces
- Provider adapters
- State management
- Persistence
- Utilities

Create typed service interfaces for:

- Agent registry
- Agent discovery
- Cloud connectors
- Agent invocation
- MCP registry
- Access management
- Gateway management

Implement mock versions of these services.

Keep provider-specific data separate from the normalized Atlas agent model.

Make it easy to replace a simulated service with a real API client in a future iteration.

## 17. Quality and acceptance criteria

The finished prototype must:

- Look polished and commercially credible.
- Work entirely on GitHub Pages.
- Have functional navigation and deep links.
- Have functional search, filtering and sorting.
- Support agent registration, editing and deletion.
- Persist relevant changes locally.
- Include realistic empty, loading, success and error states.
- Support dark and light themes.
- Include responsive layouts.
- Avoid broken links and non-functional primary buttons.
- Clearly distinguish simulated functionality from real functionality.
- Contain no secrets or credentials.
- Pass TypeScript checks and production builds.

Include a reset demo data action.

Test the primary user journeys in a browser.

## 18. Implementation priorities

Prioritize quality over feature count.

Build the following experiences first:

1. Application shell and design system.
2. Agent discovery and catalog.
3. Agent detail and documentation.
4. A2A Agent Card viewer and import.
5. Interactive agent playground.
6. Cloud connector discovery experience.
7. Dependency graph.
8. Access and governance workflows.

If time is limited, make the first five experiences exceptionally polished before expanding the remaining sections.

Do not spend time building a real backend, authentication service or cloud infrastructure in this iteration.

## 19. Final deliverables

Deliver:

- Complete application source code.
- GitHub Pages deployment workflow.
- README with deployment instructions.
- Architecture overview.
- Summary of implemented features.
- List of simulated functionality.
- Known limitations.
- Recommendations for the next iteration.

Begin by inspecting the existing repository, if one exists. Then establish the design system and application architecture before implementing the main user journeys.

Make reasonable product and design decisions independently. Do not stop for minor design clarifications.

The final result should be a cohesive, interactive product prototype that feels ready for an enterprise product demonstration.