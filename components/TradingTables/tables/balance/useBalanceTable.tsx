import { useMemo } from 'react';
import { useBalanceTableData } from './useBalanceTableData';

import { useTranslations } from 'next-intl';
import { BasicNumberHeader } from '../../cells/BasicNumber';
import { PnLHeader } from '../../cells/PnL';
import { TokenNameHeader } from '../../cells/TokenName';

export interface PositionItem {
  coin: React.ReactNode;
  amountInNative: React.ReactNode;
  amountInUsd: React.ReactNode;
  availableAmountInNative: React.ReactNode;
  pnl: React.ReactNode;
  actions: React.ReactNode;
}

export function useBalanceTableColumns() {
  const t = useTranslations();

  const positionColumns = useMemo(() => {
    return [
      {
        header: <TokenNameHeader />,
        cell: (row: PositionItem) => {
          return row.coin;
        },
        getRawHeader: () => t('Coin'),
      },
      {
        header: <BasicNumberHeader title={t('Balance')} align="left" />,
        cell: (row: PositionItem) => row.amountInNative,
        disabled: false,
      },
      {
        header: (
          <BasicNumberHeader title={t('Available Balance')} align="left" />
        ),
        cell: (row: PositionItem) => row.availableAmountInNative,
        disabled: false,
      },
      {
        header: <BasicNumberHeader title={t('USD Value')} align="left" />,
        cell: (row: PositionItem) => row.amountInUsd,
        disabled: false,
      },
      {
        header: <PnLHeader align="left" />,
        cell: (row: PositionItem) => {
          return row.pnl;
        },
        getRawHeader: () => t('PnL'),
        disabled: false,
      },
      {
        header: () => (
          <div className="flex items-center justify-start px-3">
            {/* <Button
              variant="destructive"
              className="h-auto rounded-md px-1.5 py-0.5 text-xs"
              onClick={handleCloseAllPositions}
            >
              {t('Sell All')}
            </Button> */}
          </div>
        ),
        getRawHeader: () => '' as string,
        cell: (row: PositionItem) => {
          return row.actions;
        },
      },
    ];
  }, [t]);

  return positionColumns;
}

export const useBalanceTable = () => {
  const { balanceData, balanceLoading } = useBalanceTableData();
  const balanceColumns = useBalanceTableColumns();

  return useMemo(() => {
    return { balanceColumns, balanceData, balanceLoading };
  }, [balanceColumns, balanceData, balanceLoading]);
};
