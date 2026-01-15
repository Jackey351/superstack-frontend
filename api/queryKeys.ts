import { TimeRange } from '@/app/portfolio/types';
import { ChainType } from '@/components/DepositModal/store';
import { CoinglassHeatmapTimeRange } from '@/components/TradingPage/components/Chart/LiquidationHeatMapToolBar';
import { hyperliquidService } from '@/services/hyperliquid';
import { UserFundingParameters } from '@nktkas/hyperliquid';
import { fetchActivity, fetchVaultDepositWithdrawActivity } from './activity';
import { fetchAnnouncements } from './announcement';
import {
  fetchHyperbeatDnAllocations,
  fetchHyperbeatDnVaultsApyInfos,
} from './hyperbeat';
import { hyperunitGenerateAddress } from './hyperunit';
import {
  fetchSpotsData,
  fetchSpotsTrendData,
  searchSpotsData,
} from './markets';
import type {
  fetchPerps,
  fetchTokenPrice as fetchPerpsTokenPrice,
} from './perps';
import {
  fetchCashAccountValue,
  fetchCashBalance,
  fetchCashSummary,
  fetchSpotPNLStats,
  PortfolioRange,
} from './portfolio';
import { PointsQueryParams } from './referral';
import { fetchSettings } from './settings';
import {
  fetchDepthData,
  fetchTokenPrice as fetchSpotTokenPrice,
  fetchTokenMetadata,
  fetchTokenPnLShareInfo,
  fetchTradeAverageLine,
} from './spotDetail';
import {
  fetchOpenOrders,
  fetchOrderHistory,
  fetchPerpsLeaderboard,
  fetchPositions,
  fetchTradeHistory,
  fetchTrades,
} from './tradeTable';
import { TrenchDataParams } from './trench';
import { fetchVaultList } from './vaults';
import { fetchWatchList } from './watchList';
import { lighterService } from '@/services/lighter';
import { fetchLighterProtocolVault, fetchLighterUserVault } from './lighter';
import {
  getAccountByIds,
  getAccounts,
  getAssetsByIds,
  getGeneralInfo,
  getInterestHistory,
  getOperationHistory,
  listSubaccounts,
  questBorrowQuote,
  questRepayQuote,
  fetchHyperliquidTradeAllowance,
  fetchHyperliquidSpotWithdrawAllowance,
} from './crossMargin';

declare module '@tanstack/react-query' {
  interface Register {
    queryKey:
      | ['cash-account-value', Parameters<typeof fetchCashAccountValue>[0]]
      | ['cash-summary', Parameters<typeof fetchCashSummary>[0]]
      | ['cash-balance', Parameters<typeof fetchCashBalance>[0]]
      | ['spot-orderbook', string]
      | ['perps-orderbook', string]
      | ['perps-portfolio-stats', string, PortfolioRange]
      | ['spot-portfolio-stats', string, PortfolioRange]
      | ['vaults-portfolio-stats', string, PortfolioRange]
      | ['vault-portfolio-stats', string, PortfolioRange]
      | ['perps-books', string]
      | ['perps-liquidation', string]
      | ['coinglass-liquidation-heatmap', string, CoinglassHeatmapTimeRange]
      | ['perps-token-price', Parameters<typeof fetchPerpsTokenPrice>[0]]
      | ['spot-markets-hypercore-data', Parameters<typeof fetchSpotsData>[0]]
      | [
          'spot-markets-hypercore-trend-data',
          Parameters<typeof fetchSpotsTrendData>[0],
        ]
      | ['spot-markets-solana-data', Parameters<typeof fetchSpotsData>[0]]
      | ['spot-markets-data', Parameters<typeof fetchSpotsData>[0]]
      | ['perps-markets-data']
      | ['perps-detail', Parameters<typeof fetchPerps>[0]]
      | ['hypercore-markets-data']
      | ['search-spot-markets', string]
      | ['trench-data', TrenchDataParams]
      | ['hyperliquid-account-info']
      | ['solana-balance', string]
      | ['sol-price']
      | ['hype-balance', string]
      | ['solana-token-accounts', string | undefined | null]
      | ['token-metadata', Parameters<typeof fetchTokenMetadata>[0]]
      | ['positions', Parameters<typeof fetchPositions>[0]]
      | ['spot-order-history', Parameters<typeof fetchOrderHistory>[0]]
      | ['spot-trade-history', Parameters<typeof fetchTradeHistory>[0]]
      | ['spot-open-orders', Parameters<typeof fetchOpenOrders>[0]]
      | ['spot-trades', Parameters<typeof fetchTrades>[0]]
      | ['spot-pnl-stats', Parameters<typeof fetchSpotPNLStats>[0]]
      | ['spot-search', Parameters<typeof searchSpotsData>[0]]
      | ['spot-token-price', Parameters<typeof fetchSpotTokenPrice>[0]]
      | ['token-pnl-share-info', Parameters<typeof fetchTokenPnLShareInfo>[0]]
      | [
          'hyper-user-portfolio',
          Parameters<typeof hyperliquidService.getUserPortfolio>[0],
        ]
      | [
          'perps-open-orders',
          Parameters<typeof hyperliquidService.getUserOpenOrders>[0],
        ]
      | [
          'perps-order-history',
          Parameters<typeof hyperliquidService.getHistoricalOrders>[0],
        ]
      | ['perps-leaderboard', Parameters<typeof fetchPerpsLeaderboard>[0]]
      | [
          'perps-fills',
          Parameters<typeof hyperliquidService.getUserFillsByTime>[0],
        ]
      | ['perps-funding-history', string]
      | ['watchlist', Parameters<typeof fetchWatchList>[0]]
      | ['settings', Parameters<typeof fetchSettings>[0]]
      | [
          'perps-funding-rates',
          Parameters<typeof hyperliquidService.getFundingRates>[0],
          TimeRange | undefined,
        ]
      | ['spot-depth-chart', Parameters<typeof fetchDepthData>[0]]
      // CAUTION: due to the pagination of the activity, we need to use a different query key for the all activity(activity table)
      | ['activity', Parameters<typeof fetchActivity>[0]]
      | ['activity-deposit-withdraw', Parameters<typeof fetchActivity>[0]]
      | [
          'user-non-funding-ledger',
          Parameters<typeof hyperliquidService.getUserNonFundingLedger>[0],
        ]
      | ['wallet-hype-balance', string]
      | ['sol-balance', string]
      | ['average-lines', Parameters<typeof fetchTradeAverageLine>[0]]
      | ['referral-code', string]
      | ['reflink', string]
      | ['referral-stats', string]
      | ['referral-network', string]
      | ['points-summary', string, PointsQueryParams]
      | ['telegram-info', string]
      | ['solUsdcBalance', string]
      | ['pnlShareImageList', string]
      | ['noah-onboarding', string]
      | ['noah-customer', string]
      | ['noah-deposit', string, string]
      | ['bridge-KYCLinks', string]
      | ['bridge-createKYCLinks', string, string, string]
      | ['bridge-deposit', string, string, string]
      | ['bridge-transferDetail', string]
      | ['bridge-externalAccounts', string]
      | ['bridge-externalAccount', string, string]
      | ['cwi', string]
      | ['quoteMoonpay', string, string]
      | ['quoteCoinbase', string, string]
      | ['api-keys']
      | ['top-traders', string]
      | ['holders', string]
      | ['user-funding', UserFundingParameters]
      | ['custom-solana-token-accounts', string]
      | ['deposit-withdraw-usd-value', string[]]
      | ['hyperliquid-fee', string]
      | ['vaults-list', Parameters<typeof fetchVaultList>[0]]
      | ['vaults-descriptions-list']
      | [
          'user-vault-equities',
          Parameters<typeof hyperliquidService.infoClient.userVaultEquities>[0],
        ]
      | ['validator-summaries']
      | [
          'hyper-delegations',
          Parameters<typeof hyperliquidService.infoClient.delegations>[0],
        ]
      | [
          'hyper-delegator-rewards',
          Parameters<typeof hyperliquidService.infoClient.delegatorRewards>[0],
        ]
      | [
          'hyper-delegator-history',
          Parameters<typeof hyperliquidService.infoClient.delegatorHistory>[0],
        ]
      | [
          'hyper-delegator-summary',
          Parameters<typeof hyperliquidService.infoClient.delegatorSummary>[0],
        ]
      | [
          'hyper-user-vaults-details',
          Parameters<typeof hyperliquidService.infoClient.vaultDetails>[0],
        ]
      | [
          'hyper-user-leading-vaults',
          Parameters<typeof hyperliquidService.infoClient.leadingVaults>[0],
        ]
      | [
          'hyperliquid-max-builder-fee',
          Parameters<typeof hyperliquidService.infoClient.maxBuilderFee>[0],
        ]
      | [
          'hyperunit-generate-address',
          Parameters<typeof hyperunitGenerateAddress>[0],
        ]
      | ['hyperunit-estimate-fee']
      | ['layerzero-msg', string]
      | [
          'evm-token-balance',
          {
            contractAddress?: `0x${string}`;
            walletAddress?: `0x${string}`;
            selectedChain?: ChainType;
            tokenSymbol?: string;
            tokenName?: string;
          },
        ]
      | [
          'sub-accounts-list',
          Parameters<typeof hyperliquidService.infoClient.subAccounts>[0],
        ]
      | ['hyperliquid-webdata', string]
      | ['session']
      | ['bridge-info']
      | ['hyperbeat-vaults-infos']
      | ['hyperbeat-vault-info', string]
      | ['hyperbeat-vaults-tvl-infos']
      | ['hyperbeat-vault-tvl-history', string, '1d' | '1h']
      | ['hyperbeat-vault-historical-tvl', string]
      | ['hyperbeat-midas-vaults-apy-infos']
      | [
          'hyperbeat-dn-vaults-apy-infos',
          Parameters<typeof fetchHyperbeatDnVaultsApyInfos>[0],
        ]
      | [
          'hyperbeat-dn-allocations',
          Parameters<typeof fetchHyperbeatDnAllocations>[0],
        ]
      | ['hyperbeat-vaults-balance', string]
      | ['hyperbeat-dnvault-totalSupply', string]
      | ['hyperbeat-vault-points', string]
      | ['hyperbeat-vault-yield-earned', string, string]
      | [
          'hyperbeat-vault-deposit-withdraw-activity',
          Parameters<typeof fetchVaultDepositWithdrawActivity>[0],
        ]
      | [
          'hyperbeat-all-vault-deposit-withdraw-activity',
          Parameters<typeof fetchVaultDepositWithdrawActivity>[0],
        ]
      | ['hyperbeat-vaults-apy']
      | ['announcements', Parameters<typeof fetchAnnouncements>[0]]
      | ['announcements-pagination', Parameters<typeof fetchAnnouncements>[0]]
      | [
          'cross-margin-fetch-borrow-qoute',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          any,
        ]
      | [
          'cross-margin-fetch-repay-qoute',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          any,
        ]
      | [
          'cross-margin-fetch-adjust-qoute',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          any,
        ]
      | ['cross-margin-history']
      | ['cross-margin-open-positions']
      // cross-margin service
      | ['cross-margin-ping']
      | ['cross-margin-health-check']
      | ['cross-margin-status']
      | [
          'cross-margin-general-info',
          Parameters<typeof getGeneralInfo> | undefined,
        ]
      | [
          'cross-margin-quest-borrow-quote',
          Parameters<typeof questBorrowQuote>[0],
        ]
      | [
          'cross-margin-quest-repay-quote',
          Parameters<typeof questRepayQuote>[0],
        ]
      | ['cross-margin-subaccounts', Parameters<typeof listSubaccounts>[0]]
      | ['cross-margin-accounts', Parameters<typeof getAccounts>]
      | ['cross-margin-accounts-by-ids', Parameters<typeof getAccountByIds>[0]]
      | ['cross-margin-assets-by-ids', Parameters<typeof getAssetsByIds>[0]]
      | [
          'cross-margin-interest-history',
          Parameters<typeof getInterestHistory>[0],
        ]
      | [
          'cross-margin-operation-history',
          Parameters<typeof getOperationHistory>[0],
        ]
      | [
          'cross-margin-hyperliquid-trade-allowance',
          Parameters<typeof fetchHyperliquidTradeAllowance>[0],
        ]
      | [
          'cross-margin-hyperliquid-spot-withdraw-allowance',
          Parameters<typeof fetchHyperliquidSpotWithdrawAllowance>[0],
        ]
      | ['fetchMyWaitlist', string]
      | [
          'hyperliquid-webdata2',
          Parameters<typeof hyperliquidService.infoClient.webData2>[0],
        ]
      | ['lighter-perps-search']
      | [
          'lighter-perps-order-history',
          Parameters<typeof lighterService.getOrderHistory>[0],
        ]
      | [
          'lighter-perps-trade-history',
          Parameters<typeof lighterService.getTradeHistory>[0],
        ]
      | ['lighter-protocol', Parameters<typeof fetchLighterProtocolVault>[0]]
      | ['lighter-user-vaults', Parameters<typeof fetchLighterUserVault>[0]]
      | [
          'lighter-account-info',
          Parameters<typeof lighterService.getAccountList>[0],
        ]
      | ['lighter-pnl', Parameters<typeof lighterService.getPnlChartData>[0]]
      | [
          'lighter-perps-funding-history',
          Parameters<typeof lighterService.getFundingHistory>[0],
        ];
  }
}
