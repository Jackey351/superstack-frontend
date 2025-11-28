import { useCallback, useEffect, useState } from 'react';

import { ChainType } from '../store';
import { usePublicClient } from 'wagmi';
import { getEvmChainId, getEvmUsdcContractAddress } from './utils';
import { erc20Abi, formatUnits } from 'viem';
import { USD_DECIMALS } from '@/constants';
import USDCIcon from '@/public/usdc.png';
import { AccountToken } from '@/components/ActiveWallet/context/useAccountTokenList';
import BigNumber from 'bignumber.js';
import { useEventCallback } from '@/hooks/use-event-callback';

export function useGetEvmUsdcBalance(
  address: string,
  selectedChain: ChainType,
) {
  const [evmUsdcBalance, setEvmUsdcBalance] = useState<AccountToken | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const publicClient = usePublicClient({
    chainId: getEvmChainId(selectedChain),
  });
  const fetchEvmUsdcBalance = useCallback(async () => {
    try {
      let balance = '0';
      const decimals = selectedChain === ChainType.BSC ? 18 : USD_DECIMALS;
      const contract = getEvmUsdcContractAddress(
        selectedChain,
      ) as `0x${string}`;
      if (publicClient && address) {
        console.log('chainId: ', await publicClient.getChainId());
        setIsLoading(true);
        const res = await publicClient.readContract({
          address: contract,
          abi: erc20Abi,
          functionName: 'balanceOf',
          args: [address as `0x${string}`],
        });
        balance = new BigNumber(formatUnits(res, decimals)).toFixed(
          4,
          BigNumber.ROUND_DOWN,
        );
      }
      const usdc = {
        id: `${selectedChain}-usdc`,
        address: contract,
        name: 'USDC',
        symbol: 'USDC',
        chain: selectedChain,
        decimals,
        displayAmount: balance,
        amountUSD: balance,
        amount: balance,
        usdPrice: 1,
        imageUrl: USDCIcon.src,
      } as AccountToken;
      setEvmUsdcBalance(usdc);
      return usdc;
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [publicClient, selectedChain, address]);

  const fetchEvmUsdcBalanceCallback = useEventCallback(() => {
    fetchEvmUsdcBalance();
  });

  useEffect(() => {
    fetchEvmUsdcBalanceCallback();
  }, [address, publicClient, selectedChain, fetchEvmUsdcBalanceCallback]);

  return { evmUsdcBalance, isLoading, refetch: fetchEvmUsdcBalance };
}
