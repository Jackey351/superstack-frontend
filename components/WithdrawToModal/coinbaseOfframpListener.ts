import { useEffect, useRef } from 'react';
import { Coinbase_Offramp_PartnerUserId_Key } from './store';
import { checkCoinbaseOfframpTxStatus } from '@/api/buyToken';
import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';

export const useCoinbaseOfframpListener = () => {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const handleBridge = useBridge();

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = setInterval(async () => {
      const partnerUserId = localStorage.getItem(
        Coinbase_Offramp_PartnerUserId_Key,
      );
      if (!partnerUserId) return;

      const tx = await checkCoinbaseOfframpTxStatus(partnerUserId);
      if (!tx) {
        return;
      }
      if (tx && tx.status === 'TRANSACTION_STATUS_SUCCESS') {
        // TODO: bridge usdc from hypercore to solana
        handleBridge({
          uiAmount: tx.sell_amount,
          sourceNetwork: 'hypercore',
          targetNetwork: 'solana',
          targetAddress: tx.to_address,
        });
        localStorage.removeItem(Coinbase_Offramp_PartnerUserId_Key);
      }

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }, 1000 * 10);
  }, [handleBridge]);
};
