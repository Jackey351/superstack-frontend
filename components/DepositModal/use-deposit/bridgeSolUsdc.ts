import {
  LAST_BRIDGE_TX_ID,
  SOLANA_USDC_MINT,
  MIN_BRIDGE_AMOUNT,
} from '@/constants';
import { Connection, PublicKey } from '@solana/web3.js';
import {
  getAssociatedTokenAddress,
  TOKEN_2022_PROGRAM_ID,
} from '@solana/spl-token';
import { useCallback, useRef, useState } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { fetchBridgeStatus } from '@/api/bridge';

export function useBridgeSolUsdc() {
  const t = useTranslations();
  const [loading, setLoading] = useState(false);
  const { wallet } = useActiveWallet();
  const address = wallet?.forwardSolanaAddress;
  const handleBridge = useBridge();
  const loadingRef = useRef(false);

  const bridgeSolUsdc = useCallback(async () => {
    if (!address) {
      return;
    }
    if (loadingRef.current) {
      return;
    }
    setLoading(true);
    loadingRef.current = true;

    try {
      const lastBridgeTxId = localStorage.getItem(LAST_BRIDGE_TX_ID);
      if (lastBridgeTxId) {
        const statusRes = await fetchBridgeStatus(lastBridgeTxId);
        if (
          statusRes.details?.status === 'pending' ||
          statusRes?.message.includes('completed')
        ) {
          console.log('Last bridge tx is pending. Skip bridge');
          return true;
        } else if (
          statusRes.details?.status === 'completed' ||
          statusRes?.message.includes('completed')
        ) {
          localStorage.removeItem(LAST_BRIDGE_TX_ID);
        }
      }
      const connection = new Connection(
        process.env.NEXT_PUBLIC_SOLANA_RPC_URL!,
      );

      // Get USDC token account address
      const tokenAccountAddress = await getAssociatedTokenAddress(
        new PublicKey(SOLANA_USDC_MINT),
        new PublicKey(address),
      );
      let initialBalance = '0';
      try {
        const tokenAccountInfo =
          await connection.getTokenAccountBalance(tokenAccountAddress);
        initialBalance = tokenAccountInfo.value.uiAmountString || '0';
      } catch (_error) {
        try {
          // Using Token‑2022 program to derive associated token address (if the mint follows the Token‑2022 standard)
          const tokenAccountAddressByToken2022ProgramId =
            await getAssociatedTokenAddress(
              new PublicKey(SOLANA_USDC_MINT),
              new PublicKey(address),
              undefined,
              TOKEN_2022_PROGRAM_ID,
            );
          const tokenAccountInfo = await connection.getTokenAccountBalance(
            tokenAccountAddressByToken2022ProgramId,
          );
          initialBalance = tokenAccountInfo.value.uiAmountString || '0';
        } catch (_) {
          // console.log({ _error });
          // Account might not exist yet
          initialBalance = '0';
        }
      }
      if (Number(initialBalance) < MIN_BRIDGE_AMOUNT) {
        // minimum amount to bridge
        return;
      }
      console.log('initialBalance: ', initialBalance, new Date());
      await handleBridge({
        uiAmount: initialBalance,
        sourceNetwork: 'solana_usdc',
        targetNetwork: 'hypercore',
      });

      toast.success(t('USDC bridged to HyperCore'));
      console.log('USDC bridged to HyperCore');
      return true;
    } catch (error) {
      console.error(error);
      return false;
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, [address, handleBridge, t]);

  return { loading, bridgeSolUsdc };
}
