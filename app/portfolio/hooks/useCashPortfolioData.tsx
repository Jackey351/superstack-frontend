import { fetchCashSummary } from '@/api/portfolio';
import { totalCashAccountValueAtom } from '@/components/ActiveWallet/atoms';
import { useQuery } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { getStartTimestamp } from '../components/Performance/utils';
import { TimeRange } from '../types';

export const useCashPortfolioData = ({
  solanaAddress,
  ethereumAddress,
  activeTimeRange,
  enabled = true,
}: {
  solanaAddress?: string;
  ethereumAddress?: string;
  activeTimeRange: TimeRange;
  interval?: number;
  enabled?: boolean;
}) => {
  const totalCashAccountValue = useAtomValue(totalCashAccountValueAtom);

  const startTimestamp = useMemo(() => {
    return getStartTimestamp(activeTimeRange as TimeRange);
  }, [activeTimeRange]);

  const { data: cashSummary, isLoading: cashSummaryLoading } = useQuery({
    queryKey: [
      'cash-summary',
      {
        wallet_address: [ethereumAddress, solanaAddress].join(','),
        since_timestamp: startTimestamp,
      },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchCashSummary(params),
    enabled: enabled && !!ethereumAddress && !!solanaAddress,
  });

  return useMemo(() => {
    return {
      data: {
        ...cashSummary,
        accountValue: totalCashAccountValue,
      },
      isLoading: cashSummaryLoading,
    };
  }, [cashSummary, cashSummaryLoading, totalCashAccountValue]);
};
