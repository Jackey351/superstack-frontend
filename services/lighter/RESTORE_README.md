# Lighter WebSocket 代码还原说明

## 概述

这个文档说明了从压缩代码 `raw.js.bak` 还原的 WebSocket 服务代码。

## 还原的文件

### 1. `websocket-restored.ts` - 消息处理器
主要功能：
- WebSocket 消息路由和处理
- 订单簿数据合并（asks/bids）
- 交易数据合并
- 账户状态更新（订单、持仓、交易等）
- 批量更新机制（500ms 间隔）

关键函数：
- `handleWebSocketMessage()` - 主消息路由器
- `mergeOrderBooks()` - 订单簿合并逻辑
- `mergeTrades()` - 交易数据合并
- `updateAccountOrders()` - 账户订单更新
- `updateAccountPositions()` - 账户持仓更新
- `updateAccountTrades()` - 账户交易更新
- `startBatchUpdates()` - 启动批量更新

### 2. `websocket-store-restored.ts` - 连接管理
主要功能：
- WebSocket 连接生命周期管理
- 订阅/取消订阅频道
- 自动重连机制
- 账户切换
- Ping/Pong 心跳

关键组件：
- `useWebSocketStore` - Zustand 状态管理 store
- `CHANNEL_COMMANDS` - 频道订阅命令构建器
- 重连延迟策略：3s → 6s → 10s → 15s

## 代码结构

```
services/lighter/
├── raw.js.bak                      # 原始压缩代码
├── websocket-restored.ts           # 还原：消息处理
├── websocket-store-restored.ts     # 还原：连接管理
└── RESTORE_README.md               # 本文档
```

## 变量名映射

### 原始压缩名 → 还原名

| 原始名 | 还原名 | 说明 |
|--------|--------|------|
| `Rke` | `handleWebSocketMessage` | 主消息路由器 |
| `zke` | `handleOrderBookSubscribed` | 订单簿订阅处理 |
| `Uke` | `handleOrderBookUpdate` | 订单簿更新处理 |
| `Hke` | `handleTradeSubscribed` | 交易订阅处理 |
| `Vke` | `handleTradeUpdate` | 交易更新处理 |
| `qke` | `handleMarketStatsSubscribed` | 市场统计订阅 |
| `Wke` | `handleMarketStatsUpdate` | 市场统计更新 |
| `Gke` | `handleSpotMarketStatsSubscribed` | 现货市场统计订阅 |
| `$ke` | `handleSpotMarketStatsUpdate` | 现货市场统计更新 |
| `Kke` | `handleAccountTradesSubscribed` | 账户交易订阅 |
| `Yke` | `handleAccountTradesUpdate` | 账户交易更新 |
| `Xke` | `handleAccountPositionsSubscribed` | 账户持仓订阅 |
| `Qke` | `handleAccountPositionsUpdate` | 账户持仓更新 |
| `Zke` | `handleAccountOrdersSubscribed` | 账户订单订阅 |
| `Jke` | `handleAccountOrdersUpdate` | 账户订单更新 |
| `eAe` | `handleUserStatsSubscribed` | 用户统计订阅 |
| `tAe` | `handleUserStatsUpdate` | 用户统计更新 |
| `nAe` | `handleAccountAssetsSubscribed` | 账户资产订阅 |
| `rAe` | `handleAccountAssetsUpdate` | 账户资产更新 |
| `iAe` | `handleAccountTransaction` | 账户交易处理 |
| `sAe` | `handlePoolInfoSubscribed` | 池信息订阅 |
| `aAe` | `handlePoolInfoUpdate` | 池信息更新 |
| `oAe` | `handleHeightSubscribed` | 区块高度订阅 |
| `lAe` | `handleHeightUpdate` | 区块高度更新 |
| `cAe` | `handleNotificationSubscribed` | 通知订阅 |
| `uAe` | `handleNotificationUpdate` | 通知更新 |
| `dAe` | `resetMarketData` | 重置市场数据 |
| `Zz` | `mergeOrderBookLevels` | 合并订单簿层级 |
| `y7` | `mergeOrderBooks` | 合并订单簿 |
| `v7` | `mergeTrades` | 合并交易 |
| `b7` | `mergeLiquidationTrades` | 合并清算交易 |
| `qJ` | `mergeStats` | 合并统计数据 |
| `GJ` | `updateAccountOrders` | 更新账户订单 |
| `jke` | `updateAccountTrades` | 更新账户交易 |
| `Dke` | `setAccountVolumes` | 设置账户交易量 |
| `Fke` | `updateAccountPositions` | 更新账户持仓 |
| `Bke` | `updatePoolShares` | 更新池份额 |
| `g3` | `startBatchUpdates` | 启动批量更新 |
| `Ys` | `useWebSocketStore` | WebSocket store |
| `ki` | `CHANNEL_COMMANDS` | 频道命令 |
| `B` | `store` | 全局 store 引用 |
| `ap` | `pendingOrderBook` | 待处理订单簿 |
| `Og` | `pendingTrades` | 待处理交易 |
| `Ng` | `pendingLiquidationTrades` | 待处理清算交易 |
| `ey` | `pendingPerpsMarketsStats` | 待处理永续市场统计 |
| `ty` | `pendingSpotMarketsStats` | 待处理现货市场统计 |
| `mS` | `pendingPoolInfo` | 待处理池信息 |
| `_7` | `currentHeight` | 当前区块高度 |
| `Jz` | `updateIntervalId` | 更新定时器 ID |
| `m3` | `currentMarketId` | 当前市场 ID |
| `gE` | `transactionHandlers` | 交易处理器列表 |
| `$J` | `MAX_RETRY_ATTEMPTS` | 最大重试次数 (10) |
| `fAe` | `msgpackDecoder` | MessagePack 解码器 |
| `eU` | `parseWebSocketMessage` | 解析 WS 消息 |
| `pAe` | `getReconnectionDelay` | 获取重连延迟 |

### 全局状态变量

| 变量 | 类型 | 说明 |
|------|------|------|
| `currentMarketId` | `number \| null` | 当前订阅的市场 ID |
| `pendingOrderBook` | `OrderBook` | 待批量更新的订单簿 |
| `pendingTrades` | `Trade[]` | 待批量更新的交易 |
| `pendingLiquidationTrades` | `Trade[]` | 待批量更新的清算交易 |
| `pendingPerpsMarketsStats` | `Record<string, any>` | 待批量更新的永续市场统计 |
| `pendingSpotMarketsStats` | `Record<string, any>` | 待批量更新的现货市场统计 |
| `pendingPoolInfo` | `Record<number, any>` | 待批量更新的池信息 |
| `currentHeight` | `number` | 当前区块高度 |
| `updateIntervalId` | `NodeJS.Timeout \| null` | 批量更新定时器 |

## 批量更新机制

代码使用了批量更新机制来优化性能：

1. WebSocket 消息到达时，不立即更新 store
2. 消息数据先累积到待处理变量中（如 `pendingOrderBook`）
3. 每 500ms 执行一次批量更新
4. 批量更新后清空待处理变量

这种机制可以减少 store 更新频率，提高性能。

## 订单簿合并算法

订单簿合并使用了双指针算法：
- Asks（卖单）按价格升序排列
- Bids（买单）按价格降序排列
- 相同价格的订单，新数据覆盖旧数据
- Size 为 0 的订单会被移除（如果 `filterZero` 为 true）

## 重连策略

WebSocket 断开后的重连延迟：
- 第 1 次重试：3 秒
- 第 2 次重试：6 秒
- 第 3 次重试：10 秒
- 第 4+ 次重试：15 秒
- 最多重试 10 次

## 待完善的部分

还原代码中有一些占位函数需要补充实现：

### 1. `websocket-restored.ts` 中：
- `isWrongMarket()` - 检查消息是否属于当前市场
- `transformMetadata()` - 转换元数据格式（对应原代码中的 `Qh`）
- `transformAssets()` - 转换资产数据（对应原代码中的 `HJ`）

### 2. `websocket-store-restored.ts` 中：
- `validateMessage()` - 使用 Zod schema 验证消息格式
- `logout()` - 完整的登出逻辑（需要更新主 store）

### 3. 类型定义：
- 需要根据实际 API 响应完善各个接口的类型定义
- Trade、Order、Position 等类型需要补充完整字段

### 4. 依赖项：
- `@msgpack/msgpack` - MessagePack 编解码器
- `zustand` - 状态管理
- Zod - 数据验证（需要定义 schema）

## 使用示例

```typescript
// 初始化 WebSocket
const { actions } = useWebSocketStore();

await actions.init(
  'wss://lighter.example.com/ws',
  captureException,
  handleWebSocketMessage,
  getAuthToken,
  metadataTransformer,
  'msgpack',
  'production',
  true // isSpotEnabled
);

// 订阅市场数据
actions.subscribeMarket(123);

// 切换账户
await actions.switchAccount(456, true, onBeforeSwitch, getAccountAuthToken);

// 订阅公开池
actions.subscribePublicPool(789);

// 关闭连接
actions.forceClose();
```

## 订阅频道类型

### 公开频道（无需认证）
- `market_stats/all` - 永续合约市场统计
- `spot_market_stats/all` - 现货市场统计
- `public_market_data/{marketId}` - 市场数据（订单簿、交易）
- `pool_info/{poolIndex}` - 池信息
- `height` - 区块高度

### 私有频道（需要认证）
- `account_all_assets/{accountIndex}` - 账户资产
- `account_all_positions_fe/{accountIndex}` - 账户持仓
- `account_all_orders/{accountIndex}` - 账户订单
- `account_all_trades/{accountIndex}` - 账户交易
- `user_stats/{accountIndex}` - 用户统计
- `account_tx/{accountIndex}` - 账户交易记录
- `notification/{accountIndex}` - 通知

## 消息类型

### 订阅消息
- `subscribed/order_book` - 订单簿快照
- `subscribed/trade` - 交易快照
- `subscribed/market_stats` - 市场统计快照
- 等等...

### 更新消息
- `update/order_book` - 订单簿增量更新
- `update/trade` - 新交易
- `update/market_stats` - 市场统计更新
- 等等...

### 控制消息
- `ping` / `pong` - 心跳
- `connected` - 连接成功

## 注意事项

1. **全局状态管理**：原代码使用了全局变量，在实际使用中可能需要重构为更好的状态管理方案

2. **类型安全**：还原代码添加了 TypeScript 类型，但许多类型是推测的，需要根据实际 API 完善

3. **错误处理**：原代码的错误处理较简单，生产环境可能需要更完善的错误处理

4. **性能优化**：批量更新机制是一个好的优化，但 500ms 的间隔可能需要根据实际情况调整

5. **测试**：还原代码需要充分测试，特别是订单簿合并算法和重连逻辑

## 下一步

1. 补充缺失的工具函数实现
2. 完善 TypeScript 类型定义
3. 添加单元测试
4. 集成到现有代码库中
5. 验证与原代码的行为一致性

