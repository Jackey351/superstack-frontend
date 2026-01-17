import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';
import USDCIcon from '@/public/usdc.png';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import BigNumber from 'bignumber.js';
import { HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS } from '@/constants';
import { useActiveWallet } from '@/context/wallet';
import { useCrossMargin } from '@/context/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';
import { fetchHyperliquidBatchWithdrawAllowance } from '@/api/crossMargin';

export interface TransferableToken {
  id: string;
  name: string;
  symbol: string;
  chain: TokenChain;
  amountInNative: string;
  amountInUSD: string;
  withdrawableAmountInNative: string;
  withdrawableAmountInUSD: string;
  priceInUSD: string;
  imageUrl: string;
  isHyperPerpsUSDC: boolean;
  isHyperSpotUSDC: boolean;
  isHyperSpot: boolean;
  isLighterPerpsUSDC: boolean;
  decimals: number;
  hyperliquidSystemAddress: string;
  assetIdForQueryAllowance: string;
  universeName?: string;
  isLoading: boolean;
}

export function useTokenList({
  fromAccountAddress,
  toAccountAddress,
  fromChain,
  toChain,
  isOpen,
}: {
  fromAccountAddress: string | undefined;
  toAccountAddress: string | undefined;
  fromChain: TokenChain;
  toChain: TokenChain;
  isOpen: boolean;
}) {
  const { wallet } = useActiveWallet();
  const { accountMode } = useCrossMargin();
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const {
    data: fromHyperliquidWebData,
    refetch: refetchFromHyperliquidWebData,
  } = useQuery({
    queryKey: [
      'hyperliquid-webdata2',
      { user: (fromAccountAddress ?? '') as `0x${string}` },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.webData2(params),
    enabled: !!fromAccountAddress && isOpen,
  });

  useEffect(() => {
    window.addEventListener(
      'swap:completed',
      refetchFromHyperliquidWebData as EventListener,
    );
    return () => {
      window.removeEventListener(
        'swap:completed',
        refetchFromHyperliquidWebData as EventListener,
      );
    };
  }, [fromAccountAddress, refetchFromHyperliquidWebData]);

  const originalTokenList = useMemo<{
    enabled: TransferableToken[];
    disabled: TransferableToken[];
  }>(() => {
    if (!fromHyperliquidWebData || !fromAccountAddress || !toAccountAddress) {
      return {
        enabled: [],
        disabled: [],
      };
    }
    const hyperPerpsUSDCAmount = BigNumber(
      fromHyperliquidWebData.clearinghouseState?.withdrawable ?? '0',
    )
      .decimalPlaces(2, BigNumber.ROUND_DOWN)
      .toString();
    const hyperPerpsUSDC: TransferableToken = {
      id: 'hyper-perps-usdc',
      name: 'USDC (Perps)',
      chain: TokenChain.HyperPerps,
      symbol: 'USDC',
      amountInNative: hyperPerpsUSDCAmount,
      amountInUSD: hyperPerpsUSDCAmount,
      withdrawableAmountInNative: hyperPerpsUSDCAmount,
      withdrawableAmountInUSD: hyperPerpsUSDCAmount,
      priceInUSD: '1',
      imageUrl: USDCIcon.src,
      isHyperPerpsUSDC: true,
      isHyperSpotUSDC: false,
      isHyperSpot: false,
      isLighterPerpsUSDC: false,
      decimals: 2,
      hyperliquidSystemAddress: HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS,
      assetIdForQueryAllowance: 'USDC',
      isLoading: false,
    };
    const hyperSpotUSDC: TransferableToken = {
      id: 'hyper-spot-usdc',
      name: 'USDC (Spot)',
      chain: TokenChain.HyperCore,
      symbol: 'USDC',
      amountInNative: '0',
      amountInUSD: '0',
      withdrawableAmountInNative: '0',
      withdrawableAmountInUSD: '0',
      priceInUSD: '1',
      imageUrl: USDCIcon.src,
      isHyperPerpsUSDC: false,
      isHyperSpotUSDC: true,
      isHyperSpot: false,
      isLighterPerpsUSDC: false,
      decimals: 2,
      hyperliquidSystemAddress: HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS,
      assetIdForQueryAllowance: '0',
      isLoading: false,
    };
    const hyperSpotTokens: TransferableToken[] = [];
    // const lighterPerpsUSDC: TransferableToken = {
    //   id: 'lighter-perps-usdc',
    //   name: 'USDC (Perps)',
    //   chain: TokenChain.LighterPerps,
    //   symbol: 'USDC',
    //   amountInNative: '0',
    //   amountInUSD: '0',
    //   priceInUSD: '1',
    //   imageUrl: USDCIcon.src,
    //   isHyperPerpsUSDC: false,
    //   isHyperSpotUSDC: false,
    //   isHyperSpot: false,
    //   isLighterPerpsUSDC: true,
    //   decimals: 2,
    // };
    for (const balance of fromHyperliquidWebData?.spotState?.balances ?? []) {
      if (balance.coin === 'USDC') {
        const amountInNative = BigNumber(balance.total)
          .minus(balance.hold)
          .decimalPlaces(2, BigNumber.ROUND_DOWN)
          .toString();
        hyperSpotUSDC.amountInNative = amountInNative;
        hyperSpotUSDC.amountInUSD = amountInNative;
        hyperSpotUSDC.withdrawableAmountInNative = amountInNative;
        hyperSpotUSDC.withdrawableAmountInUSD = amountInNative;
        continue;
      }
      const tokenInfo = getHyperliquidCoinInfo({
        pairName: `${balance.coin}_USDC`,
        hyperCoreMarketData,
        chain: TokenChain.HyperCore,
        spotBalances: fromHyperliquidWebData.spotState?.balances ?? [],
      });
      if (!tokenInfo) {
        continue;
      }
      hyperSpotTokens.push({
        id: `hyper-spot-${balance.coin}`,
        name: tokenInfo.displaySymbol,
        chain: TokenChain.HyperCore,
        symbol: tokenInfo.displaySymbol,
        amountInNative: tokenInfo.withdrawableBalanceInNative,
        amountInUSD: tokenInfo.withdrawableBalanceInUSD,
        withdrawableAmountInNative: tokenInfo.withdrawableBalanceInNative,
        withdrawableAmountInUSD: tokenInfo.withdrawableBalanceInUSD,
        priceInUSD: tokenInfo.currentPriceInUSD,
        imageUrl: tokenInfo.imageUrl,
        isHyperPerpsUSDC: false,
        isHyperSpotUSDC: balance.coin === 'USDC',
        isHyperSpot: true,
        isLighterPerpsUSDC: false,
        decimals: tokenInfo.hyperliquidWeiDecimals,
        hyperliquidSystemAddress: `${tokenInfo.symbol}:${tokenInfo.address}`,
        assetIdForQueryAllowance: String(tokenInfo.hyperliquidCoinIndex),
        universeName: tokenInfo.universeName,
        isLoading: false,
      });
    }
    if (fromChain === TokenChain.HyperPerps) {
      return {
        enabled: [hyperPerpsUSDC],
        disabled: [hyperSpotUSDC, ...hyperSpotTokens],
      };
    }
    if (fromChain === TokenChain.HyperCore) {
      if (toChain === TokenChain.HyperPerps) {
        return {
          enabled: [hyperSpotUSDC],
          disabled: [hyperPerpsUSDC, ...hyperSpotTokens],
        };
      }
      return {
        enabled: [hyperSpotUSDC, ...hyperSpotTokens],
        disabled: [hyperPerpsUSDC],
      };
    }
    return {
      enabled: [],
      disabled: [],
    };
  }, [
    fromAccountAddress,
    fromChain,
    fromHyperliquidWebData,
    hyperCoreMarketData,
    toAccountAddress,
    toChain,
  ]);

  const {
    data: hyperliquidBatchWithdrawAllowance,
    isFetching: isFetchingHyperliquidBatchWithdrawAllowance,
    error: hyperliquidBatchWithdrawAllowanceError,
  } = useQuery({
    queryKey: [
      'cross-margin-hyperliquid-batch-withdraw-allowance',
      {
        userId: wallet?.userId ?? '',
        requests: [
          ...originalTokenList.enabled,
          ...originalTokenList.disabled,
        ].map((token) => ({
          address: fromAccountAddress ?? '',
          asset: token.assetIdForQueryAllowance,
          isSpot: token.chain === TokenChain.HyperCore,
        })),
      },
      accountMode,
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchHyperliquidBatchWithdrawAllowance(params),
    enabled:
      accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!fromAccountAddress &&
      !!(
        [...originalTokenList.enabled, ...originalTokenList.disabled].length > 0
      ) &&
      isOpen,
  });

  const finalTokenList = useMemo<{
    enabled: TransferableToken[];
    disabled: TransferableToken[];
  }>(() => {
    if (isFetchingHyperliquidBatchWithdrawAllowance) {
      return {
        enabled: originalTokenList.enabled.map((token) => ({
          ...token,
          isLoading: true,
        })),
        disabled: originalTokenList.disabled.map((token) => ({
          ...token,
          isLoading: true,
        })),
      };
    }
    if (hyperliquidBatchWithdrawAllowance === undefined) {
      return originalTokenList;
    }
    return {
      enabled: originalTokenList.enabled.map((token) => {
        const withdrawableAmountInNative = BigNumber.min(
          hyperliquidBatchWithdrawAllowance.results.find(
            (result) => result.asset === token.assetIdForQueryAllowance,
          )?.data?.allowance ?? token.amountInNative,
          token.amountInNative,
        )
          .decimalPlaces(token.decimals, BigNumber.ROUND_DOWN)
          .toString();
        return {
          ...token,
          withdrawableAmountInNative: String(withdrawableAmountInNative),
          withdrawableAmountInUSD: BigNumber(withdrawableAmountInNative)
            .times(token.priceInUSD)
            .toString(),
        };
      }),
      disabled: originalTokenList.disabled.map((token) => {
        const withdrawableAmountInNative = BigNumber.min(
          hyperliquidBatchWithdrawAllowance.results.find(
            (result) => result.asset === token.assetIdForQueryAllowance,
          )?.data?.allowance ?? token.amountInNative,
          token.amountInNative,
        )
          .decimalPlaces(token.decimals, BigNumber.ROUND_DOWN)
          .toString();
        return {
          ...token,
          withdrawableAmountInNative: String(withdrawableAmountInNative),
          withdrawableAmountInUSD: BigNumber(withdrawableAmountInNative)
            .times(token.priceInUSD)
            .toString(),
        };
      }),
    };
  }, [
    originalTokenList,
    hyperliquidBatchWithdrawAllowance,
    isFetchingHyperliquidBatchWithdrawAllowance,
  ]);

  return useMemo(
    () => ({
      transferableTokenList: finalTokenList,
      hyperliquidBatchWithdrawAllowanceError,
      hyperliquidBatchWithdrawAllowance,
    }),
    [
      finalTokenList,
      hyperliquidBatchWithdrawAllowanceError,
      hyperliquidBatchWithdrawAllowance,
    ],
  );
}
