import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';
import USDCIcon from '@/public/usdc.png';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import BigNumber from 'bignumber.js';
import { HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS } from '@/constants';

export interface TransferableToken {
  id: string;
  name: string;
  symbol: string;
  chain: TokenChain;
  amountInNative: string;
  amountInUSD: string;
  priceInUSD: string;
  imageUrl: string;
  isHyperPerpsUSDC: boolean;
  isHyperSpotUSDC: boolean;
  isHyperSpot: boolean;
  isLighterPerpsUSDC: boolean;
  decimals: number;
  hyperliquidSystemAddress: string;
  hyperliquidCoinIndex: number;
  universeName?: string;
  isLoading: boolean;
}

export function useTokenList({
  fromAccountAddress,
  toAccountAddress,
  fromChain,
  toChain,
}: {
  fromAccountAddress: string | undefined;
  toAccountAddress: string | undefined;
  fromChain: TokenChain;
  toChain: TokenChain;
}) {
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
    enabled: !!fromAccountAddress,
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

  const tokenList = useMemo<{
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
      priceInUSD: '1',
      imageUrl: USDCIcon.src,
      isHyperPerpsUSDC: true,
      isHyperSpotUSDC: false,
      isHyperSpot: false,
      isLighterPerpsUSDC: false,
      decimals: 2,
      hyperliquidSystemAddress: HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS,
      hyperliquidCoinIndex: -1,
      isLoading: false,
    };
    const hyperSpotUSDC: TransferableToken = {
      id: 'hyper-spot-usdc',
      name: 'USDC (Spot)',
      chain: TokenChain.HyperCore,
      symbol: 'USDC',
      amountInNative: '0',
      amountInUSD: '0',
      priceInUSD: '1',
      imageUrl: USDCIcon.src,
      isHyperPerpsUSDC: false,
      isHyperSpotUSDC: true,
      isHyperSpot: false,
      isLighterPerpsUSDC: false,
      decimals: 2,
      hyperliquidSystemAddress: HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS,
      hyperliquidCoinIndex: 0,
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
        hyperSpotUSDC.amountInNative = BigNumber(balance.total)
          .minus(balance.hold)
          .decimalPlaces(2, BigNumber.ROUND_DOWN)
          .toString();
        hyperSpotUSDC.amountInUSD = BigNumber(hyperSpotUSDC.amountInNative)
          .times(1)
          .decimalPlaces(2, BigNumber.ROUND_DOWN)
          .toString();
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
        priceInUSD: tokenInfo.currentPriceInUSD,
        imageUrl: tokenInfo.imageUrl,
        isHyperPerpsUSDC: false,
        isHyperSpotUSDC: balance.coin === 'USDC',
        isHyperSpot: true,
        isLighterPerpsUSDC: false,
        decimals: tokenInfo.hyperliquidWeiDecimals,
        hyperliquidSystemAddress: `${tokenInfo.symbol}:${tokenInfo.address}`,
        hyperliquidCoinIndex: tokenInfo.hyperliquidCoinIndex,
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

  return tokenList;
}
