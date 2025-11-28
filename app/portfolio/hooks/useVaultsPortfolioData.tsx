import { useMemo } from 'react';
import { Hex } from 'viem';
import { PortfolioData } from '../types';
import {
  allVaultAccountValueAtom,
  allVaultAccountValueLoadingAtom,
} from '@/components/ActiveWallet/atoms';
import { useQueryNonFundingLedger } from '@/components/ActiveWallet/context/useQueryNonFundingLedger';
import { useAtomValue } from 'jotai';

export const useVaultsPortfolioData = ({
  ethereumAddress,
  enabled = true,
}: {
  ethereumAddress: Hex;
  enabled?: boolean;
}) => {
  const totalValueLoading = useAtomValue(allVaultAccountValueLoadingAtom);
  const totalValue = useAtomValue(allVaultAccountValueAtom);

  const {
    data: lastVaultTxnTimestamp,
    isLoading: lastVaultTxnTimestampLoading,
  } = useQueryNonFundingLedger<number | undefined>(ethereumAddress, {
    select: (data) => {
      const result = data.findLast((item) => {
        return ['vaultDeposit', 'vaultWithdraw'].includes(item.delta.type);
      });
      return result ? result.time : undefined;
    },
    enabled,
  });

  const data = useMemo<PortfolioData | null>(() => {
    if (lastVaultTxnTimestampLoading) return null;

    return {
      accountValue: totalValue ?? 0,
      lastTxnTimestamp: lastVaultTxnTimestamp,
    };
  }, [lastVaultTxnTimestamp, totalValue, lastVaultTxnTimestampLoading]);

  return {
    data,
    isLoading: lastVaultTxnTimestampLoading || totalValueLoading,
  };
};
