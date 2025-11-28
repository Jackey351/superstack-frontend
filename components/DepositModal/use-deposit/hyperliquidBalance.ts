import { useQuery } from '@tanstack/react-query';
import { createPublicClient, formatEther, http } from 'viem';
import { useEffect, useState } from 'react';
import BigNumber from 'bignumber.js';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
const client = createPublicClient({
  chain: {
    id: 999,
    name: 'HyperEVM',
    network: 'hyperevm',
    nativeCurrency: {
      decimals: 18,
      name: 'HYPE',
      symbol: 'HYPE',
    },
    rpcUrls: {
      default: { http: ['https://rpc.hyperliquid.xyz/evm'] },
      public: { http: ['https://rpc.hyperliquid.xyz/evm'] },
    },
  },
  transport: http(process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL!),
});
export function useHyperliquidBalance(address: string) {
  const [hyperUsdcBalance, setHyperUsdcBalance] = useState('0');
  const { hyperliquidUserData: hyperliquidWebData } =
    useHyperliquidUserData(address);

  const { data: hypeBalance = '0' } = useQuery({
    queryKey: ['wallet-hype-balance', address],
    queryFn: ({ queryKey: [, address] }) =>
      client
        .getBalance({
          address: address as `0x${string}`,
        })
        .then((res) => formatEther(BigInt(res))),
    enabled: !!address,
    refetchInterval: 5000,
  });

  useEffect(() => {
    if (hyperliquidWebData) {
      setHyperUsdcBalance(
        BigNumber(hyperliquidWebData.clearinghouseState.withdrawable || 0)
          .plus(
            hyperliquidWebData.spotState?.balances.find(
              (balance) => balance.coin === 'USDC',
            )?.total ?? '0',
          )
          .toString(),
      );
    }
  }, [hyperliquidWebData, setHyperUsdcBalance]);

  return { hyperUsdcBalance, hypeBalance };
}
