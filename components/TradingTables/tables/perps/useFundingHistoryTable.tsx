import { TokenChain } from '@/services/OrderService/types';
import { useEffect, useMemo, useState } from 'react';
import { BasicNumberCell, BasicNumberHeader } from '../../cells/BasicNumber';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { useTranslations } from 'next-intl';
import { BasicTextCell } from '../../cells/BasicText';
import { useFundingHistoryDataSource } from '../../datasource/perps/useFundingHistoryDataSource';
import { IS_PROD_ENV } from '@/constants';

export interface FundingHistoryItem {
  unixTimestamp: number;
  symbol: string;
  displayName: string;
  chain: TokenChain;
  isLong: boolean;
  onClick: () => void;
  amountInNative: string;
  paymentInUsd: number;
  ratePercentage: number;
}

export function useFundingHistoryTable({
  walletAddress,
  vaultChildAddresses,
  initialEnabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  initialEnabled: boolean;
}) {
  const t = useTranslations();
  const [enabled, setEnabled] = useState(false);
  const { fundingHistoryData, isLoading, error } = useFundingHistoryDataSource({
    walletAddress,
    vaultChildAddresses,
    enabled,
  });

  const fundingHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: FundingHistoryItem) => {
          return <DateTimeCell unixTimestamp={row.unixTimestamp} />;
        },
        getRawHeader: () => t('Date'),
        getRawData: (row: FundingHistoryItem) => {
          return new Date(row.unixTimestamp * 1000).toISOString();
        },
      },
      {
        header: <TokenNameHeader />,
        cell: (row: FundingHistoryItem) => {
          return (
            <TokenNameCell
              symbol={row.symbol}
              displayName={row.displayName}
              chain={!IS_PROD_ENV ? row.chain : undefined}
              usePerpsIcon
              isBuy={row.isLong}
              onClick={row.onClick}
            />
          );
        },
        getRawHeader: () => t('Coin'),
        getRawData: (row: FundingHistoryItem) => {
          return row.symbol ?? '';
        },
      },
      {
        header: () => t('Side'),
        headerClassName: 'min-w-20',
        cell: (row: FundingHistoryItem) => (
          <BasicTextCell
            text={t(row.isLong ? 'Long' : 'Short')}
            align="left"
            className={`min-w-20 font-sans text-sm! ${row.isLong ? 'text-green-100' : 'text-red-100'}`}
          />
        ),
      },
      {
        header: <BasicNumberHeader title={t('Size')} align="left" />,
        cell: (row: FundingHistoryItem) => {
          return (
            <BasicNumberCell
              amount={row.amountInNative}
              suffix={` ${row.displayName}`}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Size'),
        getRawData: (row: FundingHistoryItem) => {
          try {
            return `${row.amountInNative} ${row.displayName}`;
          } catch {
            return '';
          }
        },
      },
      {
        header: <BasicNumberHeader title={t('Payment')} align="left" />,
        cell: (row: FundingHistoryItem) => {
          return (
            <BasicNumberCell
              amount={row.paymentInUsd}
              prefix="$"
              colored
              align="left"
            />
          );
        },
        getRawHeader: () => t('Payment'),
        getRawData: (row: FundingHistoryItem) => {
          return `$${Math.abs(Number(row.paymentInUsd))}`;
        },
      },
      {
        header: <BasicNumberHeader title={t('Rate')} align="left" />,
        cell: (row: FundingHistoryItem) => {
          return (
            <BasicNumberCell
              amount={row.ratePercentage}
              suffix="%"
              align="left"
            />
          );
        },
        getRawHeader: () => t('Rate'),
        getRawData: (row: FundingHistoryItem) => {
          try {
            return `${row.ratePercentage}%`;
          } catch {
            return '';
          }
        },
      },
    ];
  }, [t]);

  useEffect(() => {
    if (initialEnabled) {
      setEnabled(true);
    }
  }, [initialEnabled]);

  return {
    fundingHistoryColumns,
    fundingHistoryData,
    fundingHistoryLoading: isLoading,
    fundingHistoryError: error,
  };
}
