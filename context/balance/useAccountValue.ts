import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { useEffect, useState } from 'react';
import { fetchSpotPNLStats } from '@/api/portfolio';
import BigNumber from 'bignumber.js';
import { WebData2Response } from '@nktkas/hyperliquid';
import { HyperliquidSpotBalance } from '@/services/hyperliquid';

export function useAccountValue({
  hyperliquidAccountInfo,
  hyperUsdcBalance,
  hyperliquidSpotBalance,
  hypeBalance,
}: {
  hyperliquidAccountInfo: WebData2Response['clearinghouseState'] | null;
  hyperUsdcBalance: string;
  hypeBalance: string;
  hyperliquidSpotBalance: HyperliquidSpotBalance[];
}) {
  const { wallet } = useActiveWallet();

  const { data: spotAccountInfo } = useQuery({
    queryKey: [
      'spot-pnl-stats',
      { wallet_address: wallet?.solanaAddress ?? '', range: 'All' },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchSpotPNLStats(params),
    enabled: !!wallet?.solanaAddress,
    refetchInterval: 1000,
  });
  const [spotAccountValue, setSpotAccountValue] = useState(0);
  const [perpAccountValue, setPerpAccountValue] = useState(0);
  const [perpsTradableBalance, setPerpsTradableBalance] = useState(0);

  useEffect(() => {
    const perpsTotalValue = BigNumber(
      hyperliquidAccountInfo?.marginSummary?.accountValue ?? 0,
    );
    let perpsTradableBalance = perpsTotalValue.minus(
      hyperliquidAccountInfo?.marginSummary?.totalMarginUsed ?? 0,
    );
    if (perpsTradableBalance.isNegative()) {
      perpsTradableBalance = new BigNumber(0);
    }
    setPerpsTradableBalance(perpsTradableBalance.toNumber());
    const spotTotalValue = (hyperliquidSpotBalance ?? []).reduce(
      (acc, curr) => {
        return acc + Number(curr.entryNtl);
      },
      0,
    );
    const hyperSpotUsdcBalance = hyperliquidSpotBalance.find(
      (spot) => spot.coin === 'USDC',
    )?.total;
    setPerpAccountValue(
      perpsTotalValue
        .plus(spotTotalValue)
        .plus(Number(hypeBalance || 0))
        .plus(Number(hyperSpotUsdcBalance || 0))
        .toNumber(),
    );
  }, [
    hyperliquidAccountInfo,
    hyperUsdcBalance,
    hyperliquidSpotBalance,
    hypeBalance,
  ]);
  useEffect(() => {
    setSpotAccountValue(spotAccountInfo?.accountValue ?? 0);
  }, [spotAccountInfo]);

  return {
    spotAccountValue,
    perpAccountValue,
    perpsTradableBalance,
  };
}
