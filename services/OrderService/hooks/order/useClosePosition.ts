import { useCallback } from 'react';
import { LeverageType, TokenChain } from '../../types';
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
import { useIsExported } from '@/context/exported';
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

  const { hyperliquidUserData, perpsFee, spotFee } =
    useHyperliquidAccountInfo();
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();
  const { spotSettings } = useSettings();
  const { perpsPositionsData, lighterPerpsPositionsData } = usePositions();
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
            mainAddressForSigner: wallet.ethereumMainAddress ?? '',
            isUnifiedMode: wallet.isMainUnifiedMode ?? false,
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
            mainAddressForSigner: wallet.ethereumMainAddress ?? '',
            isUnifiedMode: wallet.isMainUnifiedMode ?? false,
            vaultAddress: !wallet.isHyperliquidMainEthereumAddress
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
        default:
          throw new Error('Unsupported order method');
      }
    },
    [
      currentPreset.perpsSlippage,
      currentPreset.spotSlippage,
      hyperCoreMarketData,
      hyperliquidUserData,
      isExported,
      perpsFee.maker,
      perpsFee.taker,
      perpsMarketData,
      perpsPositionsData,
      lighterPerpsPositionsData,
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
