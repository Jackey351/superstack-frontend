import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  AmountUSDWithNativeCell,
  AmountUSDWithNativeHeader,
} from '../../cells/AmountUSDWithNative';
import { BasicNumberCell, BasicNumberHeader } from '../../cells/BasicNumber';
import {
  WalletAddressCell,
  WalletAddressHeader,
} from '../../cells/WalletAddress';
import {
  RemainingWithPercentageChartCell,
  RemainingWithPercentageChartHeader,
} from '../../cells/RemainingWithPercentageChart';

export interface TopTradersItem {
  boughtInNative: number;
  boughtInUsd: number;
  soldInNative: number;
  soldInUsd: number;
  pnlInUsd: number;
  remainingUSD: number;
  remainingPercentage: number;
  traderAddress: string;
  traderUrl: string;
}

export function useTopTradersTableColumns() {
  const t = useTranslations();

  const holdersColumns = useMemo(() => {
    return [
      {
        header: <WalletAddressHeader title={t('Trader')} align="left" />,
        cell: (row: TopTradersItem) => {
          return (
            <WalletAddressCell
              address={row.traderAddress}
              href={row.traderUrl}
              filterKey="traderAddress"
              align="left"
            />
          );
        },
      },
      {
        header: <AmountUSDWithNativeHeader title={t('Bought')} />,
        cell: (row: TopTradersItem) => (
          <AmountUSDWithNativeCell
            amountUSD={row.boughtInUsd}
            amountNative={row.boughtInNative}
            color="green"
          />
        ),
      },
      {
        header: <AmountUSDWithNativeHeader title={t('Sold')} />,
        cell: (row: TopTradersItem) => (
          <AmountUSDWithNativeCell
            amountUSD={row.soldInUsd}
            amountNative={row.soldInNative}
            color="red"
          />
        ),
      },
      {
        header: <BasicNumberHeader title={t('PnL')} />,
        cell: (row: TopTradersItem) => (
          <BasicNumberCell
            amount={row.pnlInUsd}
            prefix="$"
            showSign
            showLTSign
            colored
          />
        ),
      },
      {
        header: <RemainingWithPercentageChartHeader />,
        cell: (row: TopTradersItem) => (
          <RemainingWithPercentageChartCell
            remainingUSD={row.remainingUSD}
            remainingPercentage={row.remainingPercentage}
          />
        ),
      },
    ];
  }, [t]);

  return holdersColumns;
}
