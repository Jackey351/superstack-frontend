# SUPERSTACK 前端 (SUPERSTACK Frontend)

面向超级聚合交易体验的官方前端代码库，基于 Next.js 15 与 React 19 构建，聚合 Hyperliquid 永续、现货交易、跨链桥接、MoonPay 法币入口以及 Clique 自有钱包生态。项目同时面向桌面 Web 与移动 Web，支持多语言与多网络环境，提供高性能的行情与交易界面。

## 概览
- 🎯 统一的交易入口：现货、永续、质押、奖励、金库等板块在同一套 UI 内切换。
- 🔌 多链钱包支持：集成 Clique Wallet、Solana Wallet Adapter、Wagmi 等上下文，支持 Solana 与 EVM 网络。
- 🌐 全球可用性：内置地理围栏、VPN 检测、维护公告与白名单能力。
- 📈 深度行情：TradingView、自研图表与表格虚拟滚动，覆盖 300+ 代币与 Hyperliquid 衍生品市场。
- 🚀 快速迭代：Turbopack、React Server Components、TanStack Query 与模块化 Context 组合带来敏捷的前端架构。

## 技术栈
- **框架**：Next.js 15、React 19、TypeScript 5、App Router、Server Actions
- **样式**：Tailwind CSS v4、CSS Modules、全局设计 tokens
- **状态 / 数据**：TanStack Query、Jotai、Zod、Clique Wallet SDK、Solana Wallet Adapter、Wagmi
- **图表**：TradingView、Chart.js、ECharts、Number Flow、Recharts
- **国际化**：next-intl，支持服务端 locale 检测
- **工具链**：Vitest、ESLint 9、Prettier 3、Turbopack 开发、Standalone 构建、Dockerfile 部署

## 快速开始
1. 安装依赖
   ```bash
   corepack enable
   pnpm install
   ```
2. 配置环境变量（见下文），新建 `.env.local` 并填入所需配置。
3. 启动开发服务器
   ```bash
   pnpm dev
   ```
   默认在 `http://localhost:3000` 运行，支持 Turbopack 热更新。
4. 构建与预览
   ```bash
   pnpm build
   pnpm start
   ```

如需使用 Docker，可直接执行 `docker build -t superstack-frontend .` 并按需挂载环境变量。

## 环境变量
> ✅ 必填变量建议至少覆盖 API、钱包、节点、MoonPay、桥接与分析配置。更多细节可参考 `constants.ts` 与 `app/api/*`。

### 前端公开变量 (`NEXT_PUBLIC_`)
| 变量 | 说明 | 示例 |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_ENV` | 站点环境标识，影响配置与埋点 | `local` / `sit` / `uat` / `prod` |
| `NEXT_PUBLIC_API_BASE_URL` | 后端 API 基础地址 | `https://api.test.superstack.xyz` |
| `NEXT_PUBLIC_WALLET_BASE_URL` | Clique Wallet 服务地址 | `https://wallet-service.test.superstack.xyz` |
| `NEXT_PUBLIC_WS_API_BASE_URL` | WebSocket 流接口 | `wss://ws.test.superstack.xyz` |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Solana RPC 访问点 | `https://api.mainnet-beta.solana.com` |
| `NEXT_PUBLIC_SOLANA_WS_RPC_URL` | Solana WebSocket 访问点 | `wss://api.mainnet-beta.solana.com` |
| `NEXT_PUBLIC_SOLANA_NAME` | Solana 网络名称 | `mainnet-beta` |
| `NEXT_PUBLIC_ETHEREUM_RPC_URL` | EVM RPC 访问点 | `https://mainnet.infura.io/v3/<project>` |
| `NEXT_PUBLIC_ETHEREUM_CHAIN_ID` | EVM Chain ID | `1` |
| `NEXT_PUBLIC_ETHEREUM_NAME` | EVM 网络名称 | `mainnet` |
| `NEXT_PUBLIC_BRIDGE_AGGREGATOR_BASE_URL` | 聚合桥 API | `https://hot-bridge.test.superstack.xyz/` |
| `NEXT_PUBLIC_RELAY_API_BASE_URL` | 即时交易/报价服务 API | `https://relay.superstack.xyz` |
| `NEXT_PUBLIC_MOONPAY_API_KEY` | MoonPay 公钥，用于买币入口 | `<moonpay-public-key>` |
| `NEXT_PUBLIC_MOONPAY_DEBUG` | MoonPay 调试开关 | `false` |
| `NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL` | 聚焦代币路由（可选） | `HYPE` |
| `NEXT_PUBLIC_AZURE_APPLICATION_INSIGHTS_CONNECTION_STRING` | Azure App Insights 配置 | `<connection-string>` |
| `NEXT_PUBLIC_IP_INFO_API_BASE_URL` | IP 信息服务地址 | `https://ipinfo.io` |
| `NEXT_PUBLIC_APP_ID` | 站点 ID，用于 IP 校验 | `superstack-frontend` |
| `NEXT_PUBLIC_MIN_BRIDGE_AMOUNT` | 最小桥接金额 (USD) | `1` |
| `NEXT_PUBLIC_MIN_SOL_BALANCE_FOR_AUTO_BRIDGE` | 自动桥接最低 SOL 余额 | `0.05` |
| `NEXT_PUBLIC_ALLOW_DISABLE_BLOCKING` | 允许用户关闭地理限制 | `false` |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog 项目 API Key，用于产品分析 | `phc_xxxx` |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog 实例地址 | `https://us.i.posthog.com` |

### 服务端变量
| 变量 | 说明 |
| --- | --- |
| `BRIDGE_BASE_URL` / `BRIDGE_API_KEY` | 桥接服务凭证，用于创建与查询跨链交易 |
| `NOAH_BASE_URL` / `NOAH_API_KEY` / `NOAH_PRIVATE_KEY` | Noah 交易服务 (JWT) 所需配置 |
| `STRIPE_SECRET_KEY` | Stripe Onramp 私钥，用于法币入口会话 |
| `IP_INFO_API_KEY` | IP 情报服务密钥，配合地理围栏使用 |
| `IP_BLOCKER_GEO_CONFIG` / `IP_BLOCKER_VPN_CONFIG` | 受限区域或 VPN 标签列表 (使用 `|` 分隔) |
| `IP_BLOCKER_WHITELIST` | IP 白名单 (逗号分隔) |

其他可选变量：`NEXT_PUBLIC_BRIDGE_ENV`、`NEXT_PUBLIC_REFERRAL_ACCOUNT`、`NEXT_PUBLIC_JUPITER_API_KEY`、`NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS` 等视业务需求启用。

## 常用脚本
| 命令 | 用途 |
| --- | --- |
| `pnpm dev` | 开发模式 (Turbopack) |
| `pnpm build` | 生成产物 (Standalone) |
| `pnpm start` | 以 Node 运行构建结果 |
| `pnpm lint` | 类型检查 + ESLint 规则验证 |
| `pnpm lint:fix` | 自动修复可修复的 lint 问题 |
| `pnpm check-types` | 独立的 TypeScript 检查 |
| `pnpm test` / `pnpm test:run` | 在 Vitest 中运行单元测试 |
| `pnpm test:coverage` | 生成测试覆盖率报告 |
| `pnpm test:ui` | 交互式 Vitest UI |

## 目录结构速览
```text
app/                   # Next.js App Router，各功能页面与布局
components/            # 可复用 UI 组件与模块
context/               # 全局状态管理 (钱包、持仓、桥接、Hyperliquid 等)
api/                   # 面向前端的轻量 API 客户端封装
lib/                   # 工具方法、websocket、配置常量
public/                # 静态资源、TradingView 库、字体、图标
messages/ & i18n/      # 国际化资源与配置
script/                # 构建或运维辅助脚本
constants.ts           # 关键常量与环境变量映射
```

## 架构要点
- **Context 分层**：`ContextGroup` 统一挂载钱包、余额、仓位、Hyperliquid、MoonPay、GeoBlocking 等上下文，确保业务模块解耦。
- **数据获取**：TanStack Query 搭配自定义 hooks，兼容 SSR 预取与客户端实时更新；WebSocket 封装位于 `lib/websocket`。
- **表格与图表**：大量使用虚拟滚动、TradingView 脚本、dnd-kit 等，保障大数据量渲染性能。
- **合规与风控**：地理阻断、维护模式、IP Token 校验均集中在 `context/geoblocking` 与 `middleware.ts`。
- **国际化**：基于 next-intl，服务端读取 locale 并注入，所有文案位于 `messages/`。

## 质量保障
- 类型与语法：`pnpm lint` 同时运行 `tsc --noEmit` 与 ESLint。
- 测试：`pnpm test` 使用 Vitest + jsdom，支持 UI 面板与覆盖率统计。
- 格式化：Prettier (含 Tailwind 插件) 通过编辑器或 `lint:fix` 自动对齐。

## 部署建议
1. 确保环境变量在目标环境就绪 (CI/CD 中可注入 `.env` 或密钥仓库)。
2. 执行 `pnpm install --frozen-lockfile && pnpm build` 生成 `.next/standalone`。
3. 通过 `pnpm start` 或 Docker 镜像 (`node:20-alpine` 基础镜像) 交付。
4. 如需 CDN 缓存 TradingView 静态资源，可参照 `next.config.ts` 中的自定义 headers。
5. `next.config.ts` 中的通配符 CORS 仅在开发模式启用，生产环境请在网关或 CDN 上配置符合业务需求的跨域策略。

## 贡献与支持
- 提交代码前请跑通 `pnpm lint` 与 `pnpm test`。
- 采用 Conventional Commits 与多分支流程，PR 需附带变更说明。
- 如需新增服务集成，请在 PR 中补充环境变量说明与相关文档。

欢迎贡献、反馈与建议，共同完善 SUPERSTACK 的交易体验。
