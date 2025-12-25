import { useActiveWallet } from '@/context/wallet';

import { useCallback, useEffect, useRef } from 'react';
import { useGetSolUsdcBalance } from '@/components/DepositModal/use-deposit/getSolUsdcBalance';
import BigNumber from 'bignumber.js';
import { useCoinPrice } from './use-coin-price';
import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';
const SOL_LOWER_LIMIT =
  process.env.NEXT_PUBLIC_MIN_SOL_BALANCE_FOR_AUTO_BRIDGE || '0.01';

const MIN_BRIDGE_AMOUNT = process.env.NEXT_PUBLIC_MIN_BRIDGE_AMOUNT || '1';
/**
 * Transfer USDC to SOL when the sol balance is less than 0.1 and the usdc balance is enough.
 */
export const useTransferUsdcToSol = () => {
  const { wallet } = useActiveWallet();
  const { solToUsdc } = useCoinPrice();
  const handleBridge = useBridge();
  const isPendingRef = useRef(false);

  const solanaAddress = wallet?.solanaAddress;

  const { refetch: getSolUsdcBalance } = useGetSolUsdcBalance(
    solanaAddress ?? '',
  );

  const handleBridgeRef = useRef(handleBridge);
  const solToUsdcRef = useRef(solToUsdc);
  const getSolUsdcBalanceRef = useRef(getSolUsdcBalance);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const checkAndTransferUsdcToSol = useCallback(async () => {
    try {
      if (!solanaAddress) return;
      if (isPendingRef.current) return;
      isPendingRef.current = true;
      const solBalance = await wallet?.walletAPI?.getSolanaBalance(
        wallet?.solanaAddress ?? '',
      );
      const solUsdc = await getSolUsdcBalanceRef.current();
      const solUsdcBalance = BigNumber(solUsdc.displayAmount).toNumber();
      let usdcAmountToTransfer = BigNumber(solToUsdcRef.current)
        .times(Number(SOL_LOWER_LIMIT) * 1.2 - Number(solBalance)) // add 20% buffer for bridge fee
        .toFixed(2);
      if (Number(usdcAmountToTransfer) === 0) {
        return;
      }
      if (Number(usdcAmountToTransfer) < Number(MIN_BRIDGE_AMOUNT)) {
        usdcAmountToTransfer = MIN_BRIDGE_AMOUNT;
      }
      if (
        Number(solBalance) < Number(SOL_LOWER_LIMIT) &&
        Number(solUsdcBalance) > Number(usdcAmountToTransfer)
      ) {
        console.log('sol balance', solBalance);
        await handleBridgeRef.current({
          // bridge usdc to sol
          uiAmount: usdcAmountToTransfer,
          sourceAddress: solanaAddress,
          sourceNetwork: 'solana_usdc',
          targetNetwork: 'solana',
          targetAddress: solanaAddress,
        });
        dispatchEvent(new Event('refetch-sol-token-accounts'));
        await new Promise((resolve) => setTimeout(resolve, 10000)); // wait for 10 seconds
      }
      intervalRef.current = setTimeout(() => {
        checkAndTransferUsdcToSol();
      }, 20000);
    } catch (e) {
      console.error(e);
    } finally {
      isPendingRef.current = false;
    }
  }, [solanaAddress, wallet]);

  // useEffect(() => {
  //   checkAndTransferUsdcToSol();
  //   return () => {
  //     if (intervalRef.current) {
  //       clearTimeout(intervalRef.current);
  //       intervalRef.current = null;
  //     }
  //   };
  // }, [checkAndTransferUsdcToSol]);

  useEffect(() => {
    handleBridgeRef.current = handleBridge;
    solToUsdcRef.current = solToUsdc;
    getSolUsdcBalanceRef.current = getSolUsdcBalance;
  }, [handleBridge, solToUsdc, getSolUsdcBalance]);

  return { checkAndTransferUsdcToSol };
};
