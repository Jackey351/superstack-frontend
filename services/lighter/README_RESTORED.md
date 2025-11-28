# Lighter Service - 代码还原文档

## 📦 文件结构

```
services/lighter/
├── lighterDataStore.ts             # 主数据 Store（订单簿、交易、账户数据）
├── lighterWebsocketStore.ts        # WebSocket 连接 Store
├── lighterMessageHandler.ts        # WebSocket 消息处理器
├── indexRestored.ts                # 统一导出文件
├── raw.js.bak                      # 原始压缩代码（参考）
├── RESTORE_README.md               # 详细还原文档
├── RESTORATION_SUMMARY.md          # 还原总结
└── README_RESTORED.md              # 本文件
```

## 🎯 三个核心模块

### 1. **lighter-data-store.ts** - 主数据 Store

这是主数据存储，使用 Zustand + Immer 管理所有市场和账户数据。

**功能：**
- 📊 订单簿数据（asks/bids）
- 💱 交易数据（trades/liquidations）
- 📈 市场统计（永续/现货）
- 👤 账户数据（持仓、订单、资产、交易）
- 📏 区块高度

**主要 API：**

```typescript
import { useLighterDataStore, getAccountData, getCurrentAccountData } from './services/lighter'

// 在组件中使用
function MyComponent() {
  const orderBook = useLighterDataStore(state => state.orderBook)
  const accounts = useLighterDataStore(state => state.accounts)
  
  // 获取特定账户数据
  const accountData = getAccountData(123)
  
  // 获取当前认证账户数据
  const currentAccount = getCurrentAccountData()
}
```

**数据结构：**

```typescript
interface LighterDataState {
  // 市场数据
  orderBook: OrderBook | null
  trades: Trade[] | null
  newTrades: Trade[] | null
  liquidationTrades: Trade[] | null
  perpsMarketsStats: Record<string, unknown>
  spotMarketsStats: Record<string, unknown>
  
  // 账户数据（按索引存储）
  accounts: Record<number, AccountData>
  
  // 其他
  height: number
  accountIndex: number
  isAuthenticated: boolean
}
```

### 2. **lighter-websocket-store.ts** - WebSocket 连接 Store

管理 WebSocket 连接状态、订阅和重连逻辑。

**功能：**
- 🔌 WebSocket 连接管理
- 🔄 自动重连（延迟递增策略）
- 💓 心跳检测（ping/pong）
- 📡 频道订阅/取消订阅
- 👥 账户切换

**主要 API：**

```typescript
import { useLighterWebSocketStore, LIGHTER_CHANNEL_COMMANDS } from './services/lighter'

// 初始化连接
const { actions } = useLighterWebSocketStore()

await actions.init(
  'wss://api.lighter.xyz/ws',
  captureException,
  notificationHandler, // 通知处理函数
  getAuthToken,
  'msgpack',
  'production',
  true // isSpotEnabled
)

// 订阅市场
actions.subscribeMarket(123)

// 切换账户
await actions.switchAccount(456, true, onBeforeSwitch, getAccountAuthToken)

// 订阅公开池
actions.subscribePublicPool(789)

// 手动订阅频道
actions.subscribeChannel(
  LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_PUBLIC_MARKET_DATA(123)
)

// 关闭连接
actions.forceClose()
```

**频道命令：**

```typescript
// 公开频道（无需认证）
LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_PUBLIC_MARKET_DATA(marketId)
LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_PERPS_MARKETS_STATS()
LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_SPOT_MARKETS_STATS()
LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_POOL_INFO(poolIndex)
LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_BLOCK_HEIGHT()

// 私有频道（需要认证）
LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_ACCOUNT_POSITIONS(accountIndex, authToken)
LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_ACCOUNT_ORDERS(accountIndex, authToken)
LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_ACCOUNT_TRADES(accountIndex, authToken)
LIGHTER_CHANNEL_COMMANDS.SUBSCRIBE_ACCOUNT_ASSETS(accountIndex, authToken)
// ... 更多频道
```

**重连策略：**
- 第 1 次重试：3 秒
- 第 2 次重试：6 秒
- 第 3 次重试：10 秒
- 第 4+ 次重试：15 秒
- 最多重试：10 次

### 3. **lighter-message-handler.ts** - 消息处理器

处理所有 WebSocket 消息并更新 data store。

**功能：**
- 📨 消息路由（23 种消息类型）
- 🔀 订单簿合并（双指针算法）
- 📊 数据合并和去重
- ⏱️ 批量更新（500ms 间隔）
- 🔔 交易通知处理

**主要 API：**

```typescript
import { handleWebSocketMessage, resetMarketData, registerTransactionHandler } from './services/lighter'

// 处理 WebSocket 消息（通常由 WebSocket store 调用）
handleWebSocketMessage(message, notificationHandler, metadataTransformer)

// 重置市场数据（切换市场时）
resetMarketData(newMarketId)

// 注册交易处理器
registerTransactionHandler((tx) => {
  console.log('New transaction:', tx)
})
```

**消息类型：**
- `subscribed/*` - 订阅成功（返回快照）
- `update/*` - 增量更新
- `ping/pong` - 心跳
- `connected` - 连接成功

## 🚀 快速开始

### 完整使用示例

```typescript
import {
  useLighterDataStore,
  useLighterWebSocketStore,
  handleWebSocketMessage,
  LIGHTER_CHANNEL_COMMANDS,
} from './services/lighter'

// 1. 初始化 WebSocket 连接
const { actions: wsActions } = useLighterWebSocketStore()

await wsActions.init(
  'wss://api.lighter.xyz/ws',
  captureException,
  notificationHandler,
  getAuthToken,
  'msgpack',
  'production',
  true
)

// 2. 订阅市场数据
wsActions.subscribeMarket(123)

// 3. 在组件中读取数据
function TradingView() {
  const orderBook = useLighterDataStore(state => state.orderBook)
  const trades = useLighterDataStore(state => state.trades)
  const accountData = useLighterDataStore(state => 
    state.accounts[state.accountIndex]
  )
  
  return (
    <div>
      <OrderBook data={orderBook} />
      <TradeList trades={trades} />
      <AccountInfo account={accountData} />
    </div>
  )
}

// 4. 切换账户
await wsActions.switchAccount(
  newAccountIndex,
  true,
  async () => {
    // 切换前的准备工作
    console.log('Switching account...')
  },
  async (accountIndex) => {
    // 获取账户的认证 token
    return await getAccountAuthToken(accountIndex)
  }
)
```

## 🔧 配置选项

### WebSocket 初始化参数

```typescript
actions.init(
  url,                    // WebSocket URL
  captureException,       // 错误捕获函数
  notificationHandler,    // 通知处理函数
  getAuthToken,          // 获取认证 token 的函数
  encoding,              // 'json' | 'msgpack'
  server,                // 可选的服务器标识
  isSpotEnabled          // 是否启用现货市场
)
```

## 📊 数据流

```
WebSocket 消息
    ↓
lighter-message-handler.ts
    ↓
(批量更新 500ms)
    ↓
lighter-data-store.ts
    ↓
React 组件
```

## 🎨 核心算法

### 订单簿合并算法

使用双指针算法合并两个已排序的价格数组：

```typescript
// 时间复杂度：O(m + n)
// Asks：价格从低到高（升序）
// Bids：价格从高到低（降序）
// 相同价格：新数据覆盖旧数据
// Size = 0：移除该价格层级
```

### 批量更新机制

```typescript
// 每 500ms 执行一次批量更新
setInterval(() => {
  // 1. 检查待处理数据
  // 2. 合并所有变更
  // 3. 一次性更新 store
  // 4. 清空缓存
}, 500)
```

**优点：**
- 减少 store 更新频率
- 减少组件 re-render
- 提高整体性能

## 🔍 与原代码的对应关系

| 原代码变量 | 新名称 | 说明 |
|-----------|--------|------|
| `B` | `useLighterDataStore` | 主数据 Store |
| `Ys` | `useLighterWebSocketStore` | WebSocket Store |
| `Rke` | `handleWebSocketMessage` | 消息路由器 |
| `ki` | `LIGHTER_CHANNEL_COMMANDS` | 频道命令 |
| `ap` | `pendingOrderBook` | 待处理订单簿 |
| `Zz` | `mergeOrderBookLevels` | 合并订单簿层级 |
| `y7` | `mergeOrderBooks` | 合并订单簿 |
| `GJ` | `updateAccountOrders` | 更新账户订单 |
| `Fke` | `updateAccountPositions` | 更新账户持仓 |
| ... | ... | 更多映射见 RESTORE_README.md |

## ⚠️ 待完善的功能

以下函数需要根据实际项目补充实现：

1. **isWrongMarket()** - 检查消息是否属于当前市场
2. **MessagePack 解码** - 当前使用 JSON fallback

## 🧪 测试建议

```typescript
// 1. 订单簿合并测试
test('mergeOrderBooks should merge asks in ascending order', () => {
  // ...
})

// 2. WebSocket 连接测试
test('should connect and subscribe to channels', async () => {
  // ...
})

// 3. 重连机制测试
test('should retry with increasing delay', () => {
  // ...
})

// 4. 账户切换测试
test('should switch account and update subscriptions', async () => {
  // ...
})
```

## 📚 相关文档

- **RESTORE_README.md** - 详细的还原文档和变量映射
- **RESTORATION_SUMMARY.md** - 还原工作总结
- **raw.js.bak** - 原始压缩代码

## 🤝 集成到现有项目

1. **更新导入路径：**

```typescript
// 旧的
import { ... } from 'services/lighter/...'

// 新的
import { 
  useLighterDataStore,
  useLighterWebSocketStore,
  handleWebSocketMessage,
  LIGHTER_CHANNEL_COMMANDS
} from 'services/lighter/index-restored'
```

2. **替换 Store 使用：**

```typescript
// 如果之前使用了其他 store，需要逐步迁移到新的 store
```

3. **测试验证：**

- 确保订单簿数据正确显示
- 验证账户切换功能
- 检查交易数据更新
- 测试重连机制

## 💡 最佳实践

1. **使用选择器优化性能：**

```typescript
// ❌ 不好 - 会导致不必要的 re-render
const state = useLighterDataStore()

// ✅ 好 - 只在需要的数据变化时 re-render
const orderBook = useLighterDataStore(state => state.orderBook)
```

2. **批量订阅：**

```typescript
// 尽可能一次性订阅多个频道，而不是分多次
```

3. **错误处理：**

```typescript
// 总是提供错误捕获函数
const captureException = (error, context) => {
  console.error('Lighter error:', error, context)
  // 发送到错误监控服务
}
```

## 🎉 总结

这个还原的 Lighter service 提供了：

✅ **三个清晰分离的模块**
- 数据 store
- WebSocket store  
- 消息处理器

✅ **完整的 TypeScript 类型**

✅ **清晰的命名和注释**

✅ **高性能的数据合并算法**

✅ **自动重连和错误处理**

✅ **易于使用的 API**

---

如有问题，请参考详细文档或联系维护者。

