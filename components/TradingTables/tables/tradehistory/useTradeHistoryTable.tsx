import { atom, useAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { BasicTextHeader } from '../../cells/BasicText';
import { DateTimeHeader } from '../../cells/DateTime';
import { PnLHeader } from '../../cells/PnL';
import { SizeOrVauleHeader } from '../../cells/SizeOrVaule';
import { TokenNameHeader } from '../../cells/TokenName';
import { usePerpsTradeHistoryTableData } from './usePerpsTradeHistoryTableData';
import { useSpotTradeHistoryTableData } from './useSpotTradeHistoryTableData';

export type TradeHistoryItem = {
  unixTimestamp: number;
  symbol: string;
  isBuy: boolean;
  useLongShort: boolean;
  time: React.ReactNode;
  coin: React.ReactNode;
  direction: React.ReactNode;
  size: React.ReactNode;
  price: React.ReactNode;
  value: React.ReactNode;
  fee: React.ReactNode;
  closePnl: React.ReactNode;
  pnlInUsd: number;
};

const sizeColTypeAtom = atom<'size' | 'value'>('size');

export function useTradeHistoryTableColumns() {
  const t = useTranslations();
  const [sizeColType, setSizeColType] = useAtom(sizeColTypeAtom);
  const tradeHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: TradeHistoryItem) => row.time,
        getRawHeader: () => t('Date'),
        getRawData: (row: TradeHistoryItem) => {
          return new Date(row.unixTimestamp * 1000).toISOString();
        },
      },
      {
        header: <TokenNameHeader />,
        cell: (row: TradeHistoryItem) => row.coin,
        getRawHeader: () => t('Coin'),
        getRawData: (row: TradeHistoryItem) => {
          return row.symbol ?? '';
        },
      },
      {
        header: <BasicTextHeader title={t('Direction')} align="left" />,
        cell: (row: TradeHistoryItem) => row.direction,
        getRawData: (row: TradeHistoryItem) => {
          return row.useLongShort
            ? row.isBuy
              ? t('Long')
              : t('Short')
            : row.isBuy
              ? t('Buy')
              : t('Sell');
        },
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        cell: (row: TradeHistoryItem) => row.price,
      },
      {
        header: (
          <SizeOrVauleHeader
            align="left"
            sizeColType={sizeColType}
            onSizeColTypeChange={setSizeColType}
          />
        ),
        getRawHeader: () => {
          return sizeColType === 'size' ? 'Size' : 'Value';
        },
        cell: (row: TradeHistoryItem) => {
          return sizeColType === 'size' ? row.size : row.value;
        },
      },
      {
        header: <BasicTextHeader title={t('Fee')} align="left" />,
        cell: (row: TradeHistoryItem) => row.fee,
      },
      {
        header: <PnLHeader align="left" title={t('Closed PnL')} />,
        cell: (row: TradeHistoryItem) => row.closePnl,
        getRawHeader: () => t('Closed PnL'),
        getRawData: (row: TradeHistoryItem) => {
          return `${row.pnlInUsd < 0 ? '-' : row.pnlInUsd > 0 ? '+' : ''}$${Math.abs(row.pnlInUsd)}`;
        },
      },
    ];
  }, [setSizeColType, sizeColType, t]);

  return tradeHistoryColumns;
}

export const useTradeHistoryTable = ({
  isCurrentWallet,
  enabled,
  walletAddress,
  vaultChildAddresses,
}: {
  isCurrentWallet: boolean;
  enabled: boolean;
  vaultChildAddresses?: string[];
  walletAddress: string | undefined;
}) => {
  const {
    data: spotTradeHistoryData,
    loading: spotTradeHistoryLoading,
    error: spotTradeHistoryError,
  } = useSpotTradeHistoryTableData({
    isCurrentWallet,
    enabled: isCurrentWallet && enabled,
  });

  const {
    data: perpsTradeHistoryData,
    loading: perpsTradeHistoryLoading,
    error: perpsTradeHistoryError,
  } = usePerpsTradeHistoryTableData({
    walletAddress,
    vaultChildAddresses,
    enabled,
  });

  const tradeHistoryColumns = useTradeHistoryTableColumns();

  return useMemo(() => {
    return {
      tradeHistoryColumns,
      tradeHistoryData: [
        ...perpsTradeHistoryData,
        ...spotTradeHistoryData,
      ].sort((a, b) => b.unixTimestamp - a.unixTimestamp),
      tradeHistoryLoading: spotTradeHistoryLoading || perpsTradeHistoryLoading,
      tradeHistoryError: spotTradeHistoryError || perpsTradeHistoryError,
    };
  }, [
    tradeHistoryColumns,
    spotTradeHistoryData,
    perpsTradeHistoryData,
    spotTradeHistoryLoading,
    perpsTradeHistoryLoading,
    spotTradeHistoryError,
    perpsTradeHistoryError,
  ]);
};
