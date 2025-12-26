import { useCallback } from 'react';
import { LeverageType, TokenChain, TradeIntent, TradeSide } from '../../types';
import { useSettings } from '@/hooks/use-settings';
import { closeHyperPerpsPosition } from './closeHyperPerpsPosition';
import { closeHyperCorePosition } from './closeHyperCorePosition';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { getHyperliquidCoinInfo } from '../../utils/getHyperliquidCoinInfo';
import { usePositions } from '@/hooks/use-positions';
import { useTranslations } from 'next-intl';
import BigNumber from 'bignumber.js';
import { formatPerpsSize } from '@/lib/perpsPriceFormatter';
import { makeJupiterMarketOrder } from './makeJupiterMarketOrder';
import { makeJupiterLimitOrder } from './makeJupiterLimitOrder';
import { useIsExported } from '@/context/exported';
import { createSolanaToken } from '../useToken/createSolanaToken';
import { useBaseTokenList } from '../useToken/baseToken';
import { useActiveWallet } from '@/context/wallet';
import { useLighterAccount } from '@/services/lighter';
import { useLighter } from '@/services/lighter';
import { getLighterCoinInfo } from '../../utils/getLighterCoinInfo';
import { closeLighterPerpsPosition } from './closeLighterPerpsPosition';

export type IClosePositionParams = (
  | {
      symbol: string;
      chain: TokenChain.HyperPerps;
    }
  | {
      symbol: string;
      chain: TokenChain.LighterPerps;
    }
  | {
      pairName?: string;
      universeName?: string;
      chain: TokenChain.HyperCore;
    }
  | {
      tokenMint: string;
      chain: TokenChain.Solana;
    }
  | {
      tokenMint: string;
      chain: TokenChain.HyperEVM;
    }
) & {
  type: 'limit' | 'market';
  limitPriceInUSD: string;
  percent: string;
};

export function useClosePosition() {
  const t = useTranslations();
  const [isExported] = useIsExported();
  const lighterState = useLighter();
  const { wallet } = useActiveWallet();
  const lighterAccountInfo = useLighterAccount();
  const baseTokenList = useBaseTokenList(
    {
      symbol: '',
      chain: TokenChain.Solana,
    },
    TradeSide.Long,
  );
  const solanaUSDCToken = baseTokenList.find((t) => t.isSolanaUSDC)!;
  const { hyperliquidUserData, perpsFee, spotFee } =
    useHyperliquidAccountInfo();
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();
  const { spotSettings } = useSettings();
  const { perpsPositionsData, lighterPerpsPositionsData, solanaPositionsData } =
    usePositions();
  const currentPreset = spotSettings[spotSettings.currentPreset].fields.Sell;

  const closePosition = useCallback(
    async (params: IClosePositionParams) => {
      if (isExported) {
        throw new Error(t('restricted_from_export'));
      }
      if (
        !wallet?.ethereumAddress ||
        !wallet?.solanaAddress ||
        !wallet?.walletAPI
      ) {
        throw new Error('Wallet not connected');
      }
      switch (params.chain) {
        case TokenChain.HyperPerps: {
          const position = perpsPositionsData.find(
            (row) => row.position.coin === params.symbol,
          );
          if (!position) {
            throw new Error(t('Position not found'));
          }
          const token = getHyperliquidCoinInfo({
            symbol: params.symbol,
            chain: TokenChain.HyperPerps,
            perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
            perpsMarketDataList: perpsMarketData,
            hyperCoreMarketData,
            activeAssetData: undefined,
          });
          if (!token) {
            throw new Error('Token not found');
          }
          const size = new BigNumber(position.position.szi)
            .abs()
            .times(Number(params.percent) / 100);
          const res = await closeHyperPerpsPosition({
            token,
            size: formatPerpsSize(size, token.sizeDecimals),
            walletAddress: wallet.ethereumAddress,
            vaultAddress: !wallet.isHyperliquidMainEthereumAddress
              ? wallet.ethereumAddress
              : undefined,
            slippagePercent: Number(currentPreset.perpsSlippage),
            type: params.type,
            limitPriceInUSD: params.limitPriceInUSD,
            shouldPlaceLongOrder: Number(position.position.szi) < 0,
            leverage: {
              value: position.position.leverage.value,
              type:
                position.position.leverage.type === 'cross'
                  ? LeverageType.CROSS
                  : LeverageType.ISOLATED,
            },
            t,
            fee: {
              maker: perpsFee.maker,
              taker: perpsFee.taker,
            },
            userId: wallet.userId ?? '',
          });
          dispatchEvent(new Event('trade-success'));
          return res;
        }
        case TokenChain.HyperCore: {
          const token = getHyperliquidCoinInfo({
            chain: TokenChain.HyperCore,
            hyperCoreMarketData,
            spotBalances: hyperliquidUserData?.spotBalances ?? [],
            pairName: params.pairName,
            universeName: params.universeName,
          });
          if (!token) {
            throw new Error('Token not found');
          }
          const size = new BigNumber(token.balanceInNative)
            .abs()
            .times(Number(params.percent) / 100);
          const res = await closeHyperCorePosition({
            token,
            slippagePercent: Number(currentPreset.spotSlippage),
            walletAddress: wallet.ethereumAddress,
            vaultAddress: wallet.isHyperliquidSubAccountEthereumAddress
              ? wallet.ethereumAddress
              : undefined,
            size: formatPerpsSize(size, token.sizeDecimals),
            limitPriceInUSD: params.limitPriceInUSD,
            type: params.type,
            t,
            fee: {
              maker: spotFee.maker,
              taker: spotFee.taker,
            },
            userId: wallet.userId ?? '',
          });
          dispatchEvent(new Event('trade-success'));
          return res;
        }
        case TokenChain.LighterPerps: {
          const position = lighterPerpsPositionsData.find(
            (row) => row.symbol === params.symbol,
          );
          if (!position) {
            throw new Error(t('Position not found'));
          }
          const token = getLighterCoinInfo({
            symbol: params.symbol,
            chain: TokenChain.LighterPerps,
            perpsMarketsStats: lighterState.perpsMarketsStats,
            perpsOrderBookMetas: lighterState.perpsOrderBookMetas,
            accountData: lighterState.accounts?.[lighterState.accountIndex],
          });
          if (!token) {
            throw new Error('Token not found');
          }
          const size = new BigNumber(position.position)
            .abs()
            .times(Number(params.percent) / 100);
          const res = await closeLighterPerpsPosition({
            wallet: wallet.walletAPI,
            token,
            size: formatPerpsSize(size, token.sizeDecimals),
            slippagePercent: Number(currentPreset.perpsSlippage),
            type: params.type,
            limitPriceInUSD: params.limitPriceInUSD,
            shouldPlaceLongOrder: position.sign === -1,
            t,
            accountIndex: lighterAccountInfo?.account_index ?? 0,
          });
          dispatchEvent(new Event('trade-success'));
          return res;
        }
        case TokenChain.Solana: {
          const position = solanaPositionsData.find(
            (row) => row.metadata.tokenMint === params.tokenMint,
          );
          if (!position) {
            throw new Error(t('Position not found'));
          }
          const payToken = createSolanaToken({
            chain: TokenChain.Solana,
            decimals: position.metadata.decimals,
            imageUrl: position.metadata.imageUrl,
            symbol: position.metadata.symbol,
            tokenMint: position.metadata.tokenMint,
            marketCapUsd: 0,
            priceUsd: position.currentPriceInUSD,
            balanceInNative: position.amountInNative,
            sellInitialsInNative: String(position.sellInitialsInNative),
            dex: position.metadata.dex,
          });
          switch (params.type) {
            case 'market': {
              const res = await makeJupiterMarketOrder({
                payToken,
                receiveToken: solanaUSDCToken,
                values: {
                  payAmountInNative: BigNumber(position.amountInNative)
                    .times(Number(params.percent) / 100)
                    .decimalPlaces(
                      position.metadata.decimals,
                      BigNumber.ROUND_DOWN,
                    )
                    .toString(),
                },
                tradeAction: {
                  side: TradeSide.Long,
                  intent: TradeIntent.Close,
                },
                wallet: wallet.walletAPI,
                solanaAddress: wallet.solanaAddress,
                userId: wallet.userId ?? '',
                dynamicSlippage: false,
                slippagePercent: Number(currentPreset.spotSlippage),
                priority: currentPreset.priority,
              });
              dispatchEvent(new Event('trade-success'));
              return res;
            }
            case 'limit': {
              const payAmountInNative = BigNumber(
                position.amountInNative,
              ).times(Number(params.percent) / 100);
              const receiveAmountInNative = payAmountInNative
                .times(params.limitPriceInUSD)
                .div(1);
              const res = await makeJupiterLimitOrder({
                payToken,
                receiveToken: solanaUSDCToken,
                values: {
                  payAmountInNativeDecimals: payAmountInNative
                    .times(10 ** position.metadata.decimals)
                    .decimalPlaces(0, BigNumber.ROUND_DOWN)
                    .toString(),
                  receiveAmountInNativeDecimals: receiveAmountInNative
                    .times(10 ** solanaUSDCToken.sizeDecimals)
                    .decimalPlaces(0, BigNumber.ROUND_DOWN)
                    .toString(),
                },
                solanaAddress: wallet.solanaAddress,
                wallet: wallet.walletAPI!,
              });
              dispatchEvent(new Event('trade-success'));
              return res;
            }
          }
        }
        default:
          throw new Error('Unsupported order method');
      }
    },
    [
      currentPreset.perpsSlippage,
      currentPreset.priority,
      currentPreset.spotSlippage,
      hyperCoreMarketData,
      hyperliquidUserData,
      isExported,
      perpsFee.maker,
      perpsFee.taker,
      perpsMarketData,
      perpsPositionsData,
      lighterPerpsPositionsData,
      solanaPositionsData,
      solanaUSDCToken,
      spotFee.maker,
      spotFee.taker,
      t,
      wallet,
      lighterState,
      lighterAccountInfo,
    ],
  );

  return closePosition;
}
