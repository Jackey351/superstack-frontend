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
import Tooltip from '@/components/Tooltip';
import DisplayNumber from '@/components/DisplayNumber';

type AccountTokenWithDepositedAndWithdrew = AccountToken & {
  deposited: number;
  withdrew: number;
};

export function usePerpsBalanceTable({
  walletAddress,
}: {
  walletAddress: string | undefined;
}) {
  const t = useTranslations();
  const { wallet } = useActiveWallet();

  const cashList = useAtomValue(cashListAtom);

  const { data: cashBalance } = useQuery({
    queryKey: [
      'cash-balance',
      {
        wallet_address: [walletAddress, wallet?.solanaAddress].join(','),
      },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchCashBalance(params),
    enabled: !!walletAddress && !!wallet?.solanaAddress,
  });

  const data = useMemo(() => {
    return cashList
      .filter((t) => t.isHyperPerpsUSDC)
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

  const balanceColumns = useMemo(() => {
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
      // {
      //   header: <BasicTextHeader title={t('Total Balance')} align="left" />,
      //   cell: (row: AccountTokenWithDepositedAndWithdrew) => {
      //     return (
      //       <BasicNumberCell amount={row.amountUSD} prefix="$" align="left" />
      //     );
      //   },
      // },
      {
        header: <BasicTextHeader title={t('Available Balance')} align="left" />,
        cell: (row: AccountTokenWithDepositedAndWithdrew) => {
          return (
            <div>
              <Tooltip
                trigger={
                  <div className="cursor-pointer underline decoration-slate-500 decoration-dashed decoration-1 underline-offset-4">
                    <DisplayNumber
                      amount={row.displayAmount ?? 0}
                      className={cn(
                        'flex w-full items-center gap-1 text-right text-xs',
                        'justify-start',
                      )}
                    />
                  </div>
                }
              >
                <div>
                  {t('Tradable_amount_tooltip', {
                    amount: row.withdrawable ?? 0,
                  })}
                </div>
              </Tooltip>
            </div>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Deposited')} align="left" />,
        cell: (row: AccountTokenWithDepositedAndWithdrew) => {
          return (
            <BasicNumberCell colored amount={row.deposited} align="left" />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Withdrew')} align="left" />,
        cell: (row: AccountTokenWithDepositedAndWithdrew) => {
          return (
            <BasicNumberCell
              amount={row.withdrew}
              align="left"
              className={cn(row.withdrew > 0 && 'text-red-500')}
            />
          );
        },
      },
    ];
  }, [t]);

  return {
    balanceColumns,
    balanceData: data ?? [],
    balanceLoading: false,
    balanceError: null,
  };
}
