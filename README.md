# SUPERSTACK Frontend

The official frontend codebase for a super-aggregated trading experience, built on Next.js 15 and React 19. It aggregates Hyperliquid perpetual and spot trading, cross-chain bridging, MoonPay fiat on-ramp, and the Clique proprietary wallet ecosystem. The project targets both desktop and mobile web, supports multiple languages ​​and network environments, and provides a high-performance market data and trading interface.

## Overview
- 🎯 Unified Trading Entry Point: Spot, perpetual, staking, rewards, and vault sections are all accessible within the same UI.
- 🔌 Multi-Chain Wallet Support: Integrates Clique Wallet, Solana Wallet Adapter, Wagmi, and other contexts, supporting Solana and EVM networks.
- 🌐 Global Availability: Built-in geofencing, VPN detection, maintenance announcements, and whitelisting capabilities.
- 📈 In-Depth Market Data: TradingView, proprietary charts and tables with virtual scrolling, covering 300+ tokens and Hyperliquid derivatives markets.
- 🚀 Rapid Iteration: Turbopack, React Server Components, TanStack Query, and modular Context combination provide an agile frontend architecture.

## Technology Stack
- **Framework**: Next.js 15, React 19, TypeScript 5, App Router, Server Actions
- **Styling**: Tailwind CSS v4, CSS Modules, global design tokens
- **State/Data**: TanStack Query, Jotai, Zod, Clique Wallet SDK, Solana Wallet Adapter, Wagmi
- **Charts**: TradingView, Chart.js, ECharts, Number Flow, Recharts
- **Internationalization**: next-intl, supporting server-side locale detection
- **Toolchain**: Vitest, ESLint 9, Prettier 3, Turbopack development, Standalone build, Dockerfile deployment

## Quick Start
1. Install dependencies
```bash
corepack enable
pnpm install
```
2. Configure environment variables (see below), create a `.env.local` file and fill in the required configurations.
3. Start the development server
```bash
pnpm dev
```
Runs by default at `http://localhost:3000`, supporting Turbopack hot reloading. 4. Build and Preview
```bash
pnpm build
pnpm start
```

To use Docker, simply run `docker build -t superstack-frontend .` and mount environment variables as needed.

## Environment Variables
> ✅ Required variables should at least cover API, wallet, node, MoonPay, bridging, and analytics configurations. See `constants.ts` and `app/api/*` for more details. ### Frontend Public Variables (`NEXT_PUBLIC_`)
| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_SITE_ENV` | Site environment identifier, affecting configuration and analytics | `local` / `sit` / `uat` / `prod` |
| `NEXT_PUBLIC_API_BASE_URL` | Backend API base URL | `https://api.test.superstack.xyz` |
| `NEXT_PUBLIC_WALLET_BASE_URL` | Clique Wallet service address | `https://wallet-service.test.superstack.xyz` |
| `NEXT_PUBLIC_WS_API_BASE_URL` | WebSocket streaming interface | `wss://ws.test.superstack.xyz` |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Solana RPC endpoint | `https://api.mainnet-beta.solana.com` |
| `NEXT_PUBLIC_SOLANA_WS_RPC_URL` | Solana WebSocket endpoint | `wss://api.mainnet-beta.solana.com` |
| `NEXT_PUBLIC_SOLANA_NAME` | Solana network name | `mainnet-beta` |
| `NEXT_PUBLIC_ETHEREUM_RPC_URL` | EVM RPC endpoint | `https://mainnet.infura.io/v3/<project>` |
| `NEXT_PUBLIC_ETHEREUM_CHAIN_ID` | EVM Chain ID | `1` |
| `NEXT_PUBLIC_ETHEREUM_NAME` | EVM network name | `mainnet` |
| `NEXT_PUBLIC_BRIDGE_AGGREGATOR_BASE_URL` | Aggregator bridge API | `https://hot-bridge.test.superstack.xyz/` |
| `NEXT_PUBLIC_RELAY_API_BASE_URL` | Instant transaction/quote service API | `https://relay.superstack.xyz` |
| `NEXT_PUBLIC_MOONPAY_API_KEY` | MoonPay public key, used for the buy crypto entry point | `<moonpay-public-key>` |
| `NEXT_PUBLIC_MOONPAY_DEBUG` | MoonPay debug switch | | Variable | Description | Default Value |
|---|---|---|
| `NEXT_PUBLIC_ENABLE_GEOLOCATION_BLOCKING` | Enable geolocation blocking | `false` |
| `NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL` | Focused token routing (optional) | `HYPE` |
| `NEXT_PUBLIC_AZURE_APPLICATION_INSIGHTS_CONNECTION_STRING` | Azure App Insights configuration | `<connection-string>` |
| `NEXT_PUBLIC_IP_INFO_API_BASE_URL` | IP information service address | `https://ipinfo.io` |
| `NEXT_PUBLIC_APP_ID` ​​| Site ID, used for IP verification | `superstack-frontend` |
| `NEXT_PUBLIC_MIN_BRIDGE_AMOUNT` | Minimum bridge amount (USD) | `1` |
| `NEXT_PUBLIC_MIN_SOL_BALANCE_FOR_AUTO_BRIDGE` | Minimum SOL balance for automatic bridging | `0.05` |
| `NEXT_PUBLIC_ALLOW_DISABLE_BLOCKING` | Allow users to disable geographical restrictions | `false` |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog project API Key, for product analytics | `phc_xxxx` |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog instance address | `https://us.i.posthog.com` |

### Server-side Variables
| Variable | Description |
|---|---|
| `BRIDGE_BASE_URL` / `BRIDGE_API_KEY` | Bridge service credentials, used for creating and querying cross-chain transactions |
| `NOAH_BASE_URL` / `NOAH_API_KEY` / `NOAH_PRIVATE_KEY` | Configuration required for Noah transaction service (JWT) |
| `STRIPE_SECRET_KEY` | Stripe Onramp private key, used for fiat currency entry sessions |
| `IP_INFO_API_KEY` | IP intelligence service key, used with geofencing |
| `IP_BLOCKER_GEO_CONFIG` / `IP_BLOCKER_VPN_CONFIG` | List of restricted regions or VPN tags (separated by `|`) |
| `IP_BLOCKER_WHITELIST` | IP whitelist (comma-separated) | Other optional variables: `NEXT_PUBLIC_BRIDGE_ENV`, `NEXT_PUBLIC_REFERRAL_ACCOUNT`, `NEXT_PUBLIC_JUPITER_API_KEY`, `NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS`, etc., enabled as needed based on business requirements.

## Common Scripts
| Command | Purpose |
| --- | --- |
| `pnpm dev` | Development mode (Turbopack) |
| `pnpm build` | Generate build artifacts (Standalone) |
| `pnpm start` | Run the build result with Node |
| `pnpm lint` | Type checking + ESLint rule validation |
| `pnpm lint:fix` | Automatically fix fixable lint issues |
| `pnpm check-types` | Independent TypeScript check |
| `pnpm test` / `pnpm test:run` | Run unit tests in Vitest |
| `pnpm test:coverage` | Generate test coverage report |
| `pnpm test:ui` | Interactive Vitest UI |

## Directory Structure Overview
```text
app/                   # Next.js App Router, various functional pages and layouts
components/            # Reusable UI components and modules
context/               # Global state management (wallet, positions, bridging, Hyperliquid, etc.)
api/                   # Lightweight API client wrapper for the frontend
lib/                   # Utility methods, websocket, configuration constants
public/                # Static resources, TradingView library, fonts, icons
messages/ & i18n/      # Internationalization resources and configuration
script/                # Build or operation and maintenance auxiliary scripts
constants.ts           # Key constants and environment variable mapping
```

## Architectural Highlights
- **Context Layering**: `ContextGroup` uniformly mounts contexts such as wallet, balance, positions, Hyperliquid, MoonPay, GeoBlocking, etc., ensuring decoupling of business modules.
- **Data Fetching**: TanStack Query combined with custom hooks, compatible with SSR pre-fetching and client-side real-time updates; WebSocket encapsulation is located in `lib/websocket`.
- **Tables and Charts**: Extensive use of virtual scrolling, TradingView scripts, dnd-kit, etc., to ensure rendering performance for large amounts of data. - **Compliance and Risk Control**: Geoblocking, maintenance mode, and IP Token verification are all handled in `context/geoblocking` and `middleware.ts`.
- **Internationalization**: Based on next-intl, the server reads and injects the locale, and all text is located in `messages/`.

## Quality Assurance
- Types and Syntax: `pnpm lint` runs `tsc --noEmit` and ESLint simultaneously.
- Testing: `pnpm test` uses Vitest + jsdom, supporting UI panels and coverage statistics.
- Formatting: Prettier
