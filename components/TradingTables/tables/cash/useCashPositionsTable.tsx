import { fetchCashBalance } from '@/api/portfolio';
import { cashListAtom } from '@/components/ActiveWallet/atoms';
import { AccountToken } from '@/components/ActiveWallet/context/useAccountTokenList';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextHeader } from '../../cells/BasicText';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { cn } from '@/lib/utils';

type AccountTokenWithDepositedAndWithdrew = AccountToken & {
  deposited: number;
  withdrew: number;
};

export function useCashPositionsTable() {
  const t = useTranslations();
  const { wallet } = useActiveWallet();

  const cashList = useAtomValue(cashListAtom);

  const { data: cashBalance } = useQuery({
    queryKey: [
      'cash-balance',
      {
        wallet_address: [wallet?.ethereumAddress, wallet?.solanaAddress].join(
          ',',
        ),
      },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchCashBalance(params),
    enabled: !!wallet?.ethereumAddress && !!wallet?.solanaAddress,
  });

  const data = useMemo(() => {
    return cashList
      .map((token) => {
        const balance =
          token.name !== 'USDC (Crypto)'
            ? cashBalance?.find(
                (b) =>
                  b.token_symbol === token.symbol && b.chain === token.chain,
              )
            : null;
        return {
          ...token,
          deposited: balance?.deposited ?? 0,
          withdrew: balance?.withdrew ?? 0,
        } as AccountTokenWithDepositedAndWithdrew;
      })
      .filter((t) => t.amount && t.amount !== '0');
  }, [cashBalance, cashList]);

  const positionColumns = useMemo(() => {
    return [
      {
        header: <TokenNameHeader />,
        cell: (row: AccountTokenWithDepositedAndWithdrew) => {
          return (
            <TokenNameCell
              displayName={row.name}
              symbol={row.symbol}
              imageUrl={row.imageUrl}
              chain={row.chain}
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Balance')} align="left" />,
        cell: (row: AccountTokenWithDepositedAndWithdrew) => {
          return (
            <BasicNumberCell amount={row.amountUSD} prefix="$" align="left" />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Deposited')} align="left" />,
        cell: (row: AccountTokenWithDepositedAndWithdrew) => {
          return (
            <BasicNumberCell
              colored
              amount={row.deposited}
              prefix="$"
              align="left"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Withdrew')} align="left" />,
        cell: (row: AccountTokenWithDepositedAndWithdrew) => {
          return (
            <BasicNumberCell
              amount={row.withdrew}
              prefix="$"
              align="left"
              className={cn(row.withdrew > 0 && 'text-red-500')}
            />
          );
        },
      },
    ];
  }, [t]);

  return {
    positionColumns,
    positionsData: data ?? [],
    positionsLoading: false,
    positionsError: null,
  };
}
