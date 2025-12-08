import { useMemo } from 'react';
import {
  TradeSideCell,
  TradeSideHeader,
} from '@/components/TradingTables/cells/TradeSide';
import {
  PriceOrMarketCapCell,
  PriceOrMarketCapHeader,
} from '@/components/TradingTables/cells/PriceOrMarketCap';
import {
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '@/components/TradingTables/cells/AmountOrUSDAmount';
import {
  WalletAddressCell,
  WalletAddressHeader,
} from '@/components/TradingTables/cells/WalletAddress';
import {
  DateTimeCell,
  DateTimeHeader,
} from '@/components/TradingTables/cells/DateTime';
import {
  TransactionHashCell,
  TransactionHashHeader,
} from '../../cells/TransactionHash';
import { useTranslations } from 'next-intl';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { TokenChain } from '@/services/OrderService/types';
import { useTradesDataSource } from '../../datasource/perps/useTradesDataSource';

export interface TradeItem {
  id: string | number;
  unixTimestamp: number;
  symbol: string;
  displayName: string;
  isLong: boolean;
  chain: TokenChain;
  amountInNative: number;
  amountInUsd: number;
  priceInUsd: number;
  makerAddress: string | null;
  makerUrl: string | null;
  takerAddress: string | null;
  takerUrl: string | null;
  txHash: string;
  txUrl: string;
}

export function usePerpsTradesTable({ enabled = true }: { enabled: boolean }) {
  const t = useTranslations();
  const { tokenId } = useParsePerpsId();
  const {
    tradesData,
    tradesLoading,
    tradesError,
    isTradesPaused,
    handleTradesMouseEnter,
    handleTradesMouseLeave,
  } = useTradesDataSource({ enabled });

  const tradesColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Time')} />,
        cell: (row: TradeItem) => (
          <DateTimeCell unixTimestamp={row.unixTimestamp} format="HH:mm:ss" />
        ),
        getRawHeader: () => t('Time'),
      },
      {
        header: <TradeSideHeader />,
        cell: (row: TradeItem) => (
          <TradeSideCell useLongShort isBuy={row.isLong} />
        ),
        getRawHeader: () => t('Side'),
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: TradeItem) => (
          <AmountOrUSDAmountCell
            amountUsd={row.amountInUsd}
            amountNative={row.amountInNative}
            isBuy={row.isLong}
            symbol={tokenId ?? ''}
            showProgress
            align="left"
          />
        ),
        getRawHeader: () => t('Size'),
      },
      {
        header: (
          <PriceOrMarketCapHeader marketCapAvailable={false} align="left" />
        ),
        cell: (row: TradeItem) => (
          <PriceOrMarketCapCell
            priceUsd={row.priceInUsd}
            isBuy={row.isLong}
            align="left"
          />
        ),
        getRawHeader: () => t('Price'),
      },
      {
        header: <WalletAddressHeader title={t('Maker')} align="left" />,
        cell: (row: TradeItem) => (
          <WalletAddressCell
            filterKey="makerAddress"
            address={row.makerAddress}
            href={row.makerUrl}
            align="left"
          />
        ),
      },
      {
        header: <WalletAddressHeader title={t('Taker')} align="left" />,
        cell: (row: TradeItem) => (
          <WalletAddressCell
            filterKey="takerAddress"
            address={row.takerAddress}
            href={row.takerUrl}
            align="left"
          />
        ),
      },
      {
        header: <TransactionHashHeader align="left" />,
        cell: (row: TradeItem) => (
          <TransactionHashCell
            hash={row.txHash}
            href={row.txUrl}
            align="left"
          />
        ),
        getRawHeader: () => t('transaction_hash'),
      },
    ];
  }, [tokenId, t]);

  return {
    tradesColumns,
    tradesData,
    tradesLoading,
    tradesError,
    isTradesPaused,
    handleTradesMouseEnter,
    handleTradesMouseLeave,
  };
}
