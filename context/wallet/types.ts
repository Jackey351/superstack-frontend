import { AccountMode, WalletClient, WalletInfo } from 'superstack-wallet-sdk';
import { QueryObserverResult, RefetchOptions } from '@tanstack/react-query';
import { SubAccountsResponse } from '@nktkas/hyperliquid';
import { SessionResponse } from '@/api/telegram';

export interface ActiveWalletInfo {
  userId: string | null;
  isUnifiedMode: boolean;
  isMainUnifiedMode: boolean;
  isRootUnifiedMode: boolean;
  isBasicMode: boolean;
  isMainBasicMode: boolean;
  isRootBasicMode: boolean;
  isAdvancedMode: boolean;
  isMainAdvancedMode: boolean;
  isRootAdvancedMode: boolean;
  accountMode: AccountMode;
  mainAccountMode: AccountMode;
  rootAccountMode: AccountMode;
  accountName: string;
  mainAccountName: string;
  rootAccountName: string;
  rootEthereumAddress: `0x${string}`;
  rootSolanaAddress: string;
  solanaAddress: string;
  forwardSolanaAddress: string | null;
  forwardEthereumAddress: string | null;
  forward1SolanaAddress: string | null;
  forward1EthereumAddress: string | null;
  ethereumAddress: `0x${string}`;
  ethereumMainAddress: `0x${string}`;
  isSuperstackRootEthereumAddress: boolean;
  isSuperstackSubAccountEthereumAddress: boolean;
  isHyperliquidVaultEthereumAddress: boolean;
  isHyperliquidSubAccountEthereumAddress: boolean;
  isHyperliquidMainEthereumAddress: boolean;
  walletInfo: WalletInfo | null;
  walletAPI: WalletClient | null;
  accountIndex: number;
  mainAccountIndex: number;
  rootAccountIndex: number;
}
export type RefetchHyperliquidSubAccountsResponse = QueryObserverResult<
  | {
      name: string;
      subAccountUser: `0x${string}`;
      master: `0x${string}`;
      clearinghouseState: {
        marginSummary: {
          accountValue: string;
          totalNtlPos: string;
          totalRawUsd: string;
          totalMarginUsed: string;
        };
        crossMarginSummary: {
          accountValue: string;
          totalNtlPos: string;
          totalRawUsd: string;
          totalMarginUsed: string;
        };
        crossMaintenanceMarginUsed: string;
        withdrawable: string;
        assetPositions: {
          type: 'oneWay';
          position: {
            coin: string;
            szi: string;
            leverage:
              | {
                  type: 'isolated';
                  value: number;
                  rawUsd: string;
                }
              | {
                  type: 'cross';
                  value: number;
                };
            entryPx: string;
            positionValue: string;
            unrealizedPnl: string;
            returnOnEquity: string;
            liquidationPx: string | null;
            marginUsed: string;
            maxLeverage: number;
            cumFunding: {
              allTime: string;
              sinceOpen: string;
              sinceChange: string;
            };
          };
        }[];
        time: number;
      };
      spotState: {
        balances: {
          coin: string;
          token: number;
          total: string;
          hold: string;
          entryNtl: string;
        }[];
        evmEscrows?:
          | {
              coin: string;
              token: number;
              total: string;
            }[]
          | undefined;
      };
    }[]
  | null,
  Error
>;
export interface WalletContextType {
  wallet?: ActiveWalletInfo;
  walletInfo: WalletInfo | null;
  setWallet: (wallet: {
    ethereumAddress: string;
    parentEthereumAddress: string;
  }) => void;
  hyperliquidSubAccounts: NonNullable<SubAccountsResponse>;
  refetchHyperliquidSubAccounts: (
    options?: RefetchOptions,
  ) => Promise<RefetchHyperliquidSubAccountsResponse>;
  refetchSession: (
    options?: RefetchOptions,
  ) => Promise<QueryObserverResult<SessionResponse, Error>>;
  isInitialized: boolean;
  connect: (hideLoginModal?: boolean) => void;
  disconnect: () => void;
  isConnecting: boolean;
}
