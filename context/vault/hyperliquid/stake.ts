import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { getValidatorList } from './getValidatorList';
import BigNumber from 'bignumber.js';
import { useCallback, useEffect, useMemo } from 'react';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { useSetAtom } from 'jotai';
import { delegatorSummaryAtom, validatorListAtom } from '../atom';
import { useActiveWallet } from '@/context/wallet';

export function useStake() {
  const { wallet } = useActiveWallet();
  const { hyperliquidUserData } = useHyperliquidUserData(
    wallet?.ethereumAddress,
  );
  const setDelegatorSummary = useSetAtom(delegatorSummaryAtom);
  const setValidatorList = useSetAtom(validatorListAtom);

  const {
    data: validatorSummaries = [],
    error,
    status,
    isLoading: validatorSummariesLoading,
  } = useQuery({
    queryKey: ['validator-summaries'],
    queryFn: () => hyperliquidService.infoClient.validatorSummaries(),
  });
  const { data: delegations = [], refetch: refetchDelegations } = useQuery({
    queryKey: [
      'hyper-delegations',
      { user: (wallet?.ethereumMainAddress ?? '') as `0x${string}` },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.delegations(params),
    enabled: !!wallet?.ethereumMainAddress,
  });
  const { data: delegatorRewards = [] } = useQuery({
    queryKey: [
      'hyper-delegator-rewards',
      { user: (wallet?.ethereumMainAddress ?? '') as `0x${string}` },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.delegatorRewards(params),
    enabled: !!wallet?.ethereumMainAddress,
  });
  const {
    data: delegatorSummary,
    refetch: refetchDelegatorSummary,
    isLoading: delegatorSummaryLoading,
  } = useQuery({
    queryKey: [
      'hyper-delegator-summary',
      { user: (wallet?.ethereumMainAddress ?? '') as `0x${string}` },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.delegatorSummary(params),
    enabled: !!wallet?.ethereumMainAddress,
    initialData: {
      delegated: '0',
      undelegated: '0',
      totalPendingWithdrawal: '0',
      nPendingWithdrawals: 0,
    },
  });

  const { data: delegatorHistory = [], refetch: refetchDelegatorHistory } =
    useQuery({
      queryKey: [
        'hyper-delegator-history',
        { user: (wallet?.ethereumMainAddress ?? '') as `0x${string}` },
      ],
      queryFn: ({ queryKey: [, params] }) =>
        hyperliquidService.infoClient.delegatorHistory(params),
      enabled: !!wallet?.ethereumMainAddress,
    });

  const availableToStakeInNative = useMemo(() => {
    const hype = hyperliquidUserData?.spotState?.balances?.find(
      (token) => token.coin === 'HYPE',
    );
    const nativeAmount = BigNumber(hype?.total ?? 0)
      .minus(hype?.hold ?? 0)
      .plus(delegatorSummary.undelegated)
      .toNumber();
    return nativeAmount;
  }, [hyperliquidUserData?.spotState?.balances, delegatorSummary.undelegated]);

  const validatorList = useMemo(() => {
    return getValidatorList(validatorSummaries, delegations);
  }, [validatorSummaries, delegations]);

  const refetchStakeData = useCallback(() => {
    setTimeout(() => {
      refetchDelegations();
      refetchDelegatorHistory();
      refetchDelegatorSummary();
    }, 1000);
  }, [refetchDelegations, refetchDelegatorHistory, refetchDelegatorSummary]);

  useEffect(() => {
    setDelegatorSummary({
      data: delegatorSummary,
      isLoading: delegatorSummaryLoading,
    });
  }, [delegatorSummary, setDelegatorSummary, delegatorSummaryLoading]);

  useEffect(() => {
    if (validatorSummariesLoading && delegatorSummaryLoading) {
    }
    setValidatorList({
      data:
        validatorSummariesLoading || delegatorSummaryLoading
          ? undefined
          : validatorList,
      isLoading: validatorSummariesLoading || delegatorSummaryLoading,
    });
  }, [
    validatorList,
    setValidatorList,
    validatorSummariesLoading,
    delegatorSummaryLoading,
  ]);

  return {
    validatorsList: {
      data: validatorList,
      error,
      status,
    },
    delegations: {
      data: delegations,
      refetch: refetchDelegations,
    },
    delegatorSummary: {
      data: delegatorSummary,
      refetch: refetchDelegatorSummary,
    },
    delegatorHistory: {
      data: delegatorHistory,
      refetch: refetchDelegatorHistory,
    },
    delegatorRewards,
    availableToStakeInNative,
    refetchStakeData,
  };
}
