import {
  ActivityItem,
  fetchVaultDepositWithdrawActivity,
} from '@/api/activity';
import { useActiveWallet } from '@/context/wallet';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';

const getSource = (activity: ActivityItem) => {
  if (activity.category === 'vault_deposit') {
    return 'Deposit';
  }
  if (activity.category === 'vault_withdraw') {
    return 'Withdraw';
  }
  return activity.category;
};

export function useHyperbeatVaultHistoryTable(
  vaultAddress: string | undefined,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const { data, isLoading } = useQuery({
    queryKey: [
      'hyperbeat-vault-deposit-withdraw-activity',
      {
        wallet_address: wallet?.ethereumAddress as `0x${string}`,
        vault_address: vaultAddress!,
        limit: 500,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchVaultDepositWithdrawActivity({
        wallet_address: params.wallet_address,
        vault_address: params.vault_address,
      }),
    enabled: enabled && !!vaultAddress && !!wallet?.ethereumAddress,
  });

  const vaultHistoryColumns = useMemo(() => {
    return [
      {
        header: <BasicTextHeader title={t('Date')} align="left" />,
        cell: (_row: ActivityItem) => {
          return (
            <DateTimeCell
              unixTimestamp={_row.timestamp}
              align="left"
              className="font-sans text-sm"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Source')} align="left" />,
        cell: (_row: ActivityItem) => {
          return (
            <BasicTextCell
              text={getSource(_row)}
              align="left"
              className="font-sans text-sm"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Amount')} align="left" />,
        cell: (_row: ActivityItem) => {
          return (
            _row?.token_ui_amount && (
              <BasicNumberCell
                colored
                amount={_row.token_ui_amount}
                suffix={` ${_row.token_symbol}`}
                align="left"
              />
            )
          );
        },
      },
    ];
  }, [t]);

  return {
    vaultHistoryColumns,
    vaultHistoryData: data?.data ?? [],
    vaultHistoryLoading: isLoading,
    vaultHistoryError: null,
  };
}
