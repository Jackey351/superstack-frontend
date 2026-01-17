import { useActiveWallet } from '@/context/wallet';
import { BaseToken, IOrderServiceContext, TokenChain } from '../../types';
import { TokenView } from '../../types';
import { useCallback } from 'react';
import { collectHyperliquidBalance } from '../bridge/collectHyperliquidBalance';
import { useTranslations } from 'next-intl';
import { OrderParameters } from '@nktkas/hyperliquid';
import BigNumber from 'bignumber.js';
import {
  HYPERLIQUID_NO_FEE_USER_ID_LIST,
  PERPS_MIN_ORDER_SIZE_IN_USD,
} from '@/constants';
import { hyperliquidService } from '@/services/hyperliquid';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useSettings } from '@/hooks/use-settings';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { getHyperliquidCoinInfo } from '../../utils/getHyperliquidCoinInfo';
import { formatPerpsPrice, formatPerpsSize } from '@/lib/perpsPriceFormatter';
import { CollectBalanceError, CollectHIP3BalanceError } from './processOrder';

async function swapToSpot({
  tokenIndex,
  marketPriceInUSD,
  amountInNative,
  slippagePercent,
  mainAddressForSigner,
  isUnifiedMode,
  vaultAddress,
  userId,
  fee,
  sizeDecimals,
}: {
  tokenIndex: number;
  marketPriceInUSD: string;
  amountInNative: string;
  slippagePercent: number;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
  vaultAddress: `0x${string}` | undefined;
  sizeDecimals: number;
  userId: string;
  fee: {
    maker: number;
    taker: number;
  };
}) {
  const price = formatPerpsPrice(
    BigNumber(marketPriceInUSD).times(1 + slippagePercent / 100),
    sizeDecimals,
    false,
  );
  const size = formatPerpsSize(
    BigNumber(amountInNative).div(marketPriceInUSD),
    sizeDecimals,
  );
  const placeOrderParams: OrderParameters = {
    orders: [
      {
        a: tokenIndex,
        b: true,
        p: price,
        s: size,
        r: false,
        t: {
          limit: {
            tif: 'FrontendMarket',
          },
        },
      },
    ],
    grouping: 'na',
  };
  if (
    process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS &&
    !HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(userId)
  ) {
    placeOrderParams.builder = {
      b: process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS as `0x${string}`,
      f: fee.taker,
    };
  }

  const res = await hyperliquidService.orders.placeOrder(placeOrderParams, {
    vaultAddress,
    mainAddressForSigner,
    isUnifiedMode,
  });
  processHyperliquidError(res, CollectHIP3BalanceError);
}

export function useCollectHIP3Balance({
  payToken,
  receiveToken,
  form,
}: {
  payToken: TokenView;
  receiveToken: TokenView;
  form: IOrderServiceContext['form'];
}) {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const { spotFee } = useHyperliquidAccountInfo();
  const { spotSettings } = useSettings();
  const { hyperCoreMarketData } = useHyperliquidMarketData();

  const currentPreset = spotSettings?.[spotSettings.currentPreset]?.fields?.Buy;

  const handleCollectHIP3Balance = useCallback(() => {
    if (!wallet?.ethereumAddress) {
      throw new CollectHIP3BalanceError('Wallet not connected');
    }
    if (
      ![BaseToken.HyperPerpsUSDC, BaseToken.HyperSpotUSDC].includes(
        payToken.id as BaseToken,
      ) ||
      receiveToken.chain !== TokenChain.HyperPerps ||
      receiveToken.collateralTokenIndex === 0 ||
      payToken.hyperliquidCoinSymtemAddressIndex ===
        receiveToken.collateralTokenIndex
    ) {
      return {
        disabled: true,
        step: () => Promise.resolve(),
        toastMessage: '',
      };
    }
    const formValues = form.getValues();
    const token = getHyperliquidCoinInfo({
      tokenIndex: receiveToken.collateralTokenIndex,
      hyperCoreMarketData,
      chain: TokenChain.HyperCore,
      spotBalances: [],
    });

    return {
      disabled: false,
      step: async () => {
        if (
          BigNumber(formValues.core.pay.marginInNative).isLessThan(
            PERPS_MIN_ORDER_SIZE_IN_USD,
          )
        ) {
          throw new CollectHIP3BalanceError(`Min conversion value is $10`);
        }
        const amount = BigNumber.max(
          formValues.core.pay.marginInNative,
          PERPS_MIN_ORDER_SIZE_IN_USD,
        ).toString();
        if (payToken.chain === TokenChain.HyperPerps) {
          const res = await collectHyperliquidBalance({
            walletAddress: wallet.ethereumAddress,
            direction: 'toSpot',
            amount,
            mainAddressForSigner: wallet.ethereumMainAddress!,
            isUnifiedMode: wallet.isMainUnifiedMode!,
          });
          processHyperliquidError(res, CollectBalanceError);
        }
        if (!token) {
          throw new CollectHIP3BalanceError(
            `Token ${receiveToken.collateralTokenIndex} not found when swaping`,
          );
        }
        await swapToSpot({
          tokenIndex: token.hyperliquidCoinIndex,
          marketPriceInUSD: token.currentPriceInUSD,
          amountInNative: amount,
          slippagePercent: Number(currentPreset.spotSlippage),
          mainAddressForSigner: wallet.ethereumMainAddress!,
          isUnifiedMode: wallet.isMainUnifiedMode!,
          vaultAddress: !wallet.isHyperliquidMainEthereumAddress
            ? wallet.ethereumAddress
            : undefined,
          userId: wallet.userId ?? '',
          fee: {
            maker: spotFee.maker,
            taker: spotFee.taker,
          },
          sizeDecimals: token.sizeDecimals,
        });
      },
      toastMessage: t('converting_to', {
        receiveToken: token?.displaySymbol ?? '',
      }),
    };
  }, [
    currentPreset.spotSlippage,
    form,
    hyperCoreMarketData,
    payToken.chain,
    payToken.hyperliquidCoinSymtemAddressIndex,
    payToken.id,
    receiveToken.chain,
    receiveToken.collateralTokenIndex,
    spotFee.maker,
    spotFee.taker,
    t,
    wallet?.ethereumAddress,
    wallet?.isHyperliquidMainEthereumAddress,
    wallet?.userId,
    wallet?.ethereumMainAddress,
    wallet?.isMainUnifiedMode,
  ]);

  return handleCollectHIP3Balance;
}
