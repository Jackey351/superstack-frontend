import { useVault } from '@/hooks/use-vault';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

export interface StakingHistory {
  unixTimestamp: number;
  type: string;
  validator: string;
  amount: string;
}

export function useStakingHistory() {
  const t = useTranslations();
  const {
    stake: { validatorsList, delegatorHistory },
  } = useVault();

  const stakingHistory = useMemo<StakingHistory[]>(() => {
    return delegatorHistory.data.map((item) => {
      return {
        unixTimestamp: item.time / 1000,
        type:
          'delegate' in item.delta
            ? item.delta.delegate.isUndelegate
              ? t('Unstake')
              : t('Stake')
            : 'withdrawal' in item.delta
              ? item.delta.withdrawal.phase === 'initiated'
                ? `${t('Withdraw')} (${t('Initiated')})`
                : `${t('Withdraw')} (${t('Finalized')})`
              : t('Deposit'),
        validator: (() => {
          let text = '-';
          if ('delegate' in item.delta) {
            const validator = item.delta.delegate.validator;
            text =
              validatorsList.data.find((v) => v.validator === validator)
                ?.name ?? '-';
          }
          return text;
        })(),
        amount:
          'delegate' in item.delta
            ? item.delta.delegate.amount
            : 'withdrawal' in item.delta
              ? item.delta.withdrawal.amount
              : item.delta.cDeposit.amount,
      };
    });
  }, [delegatorHistory, t, validatorsList.data]);

  return stakingHistory;
}
