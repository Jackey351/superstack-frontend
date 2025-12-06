import { useMemo } from 'react';
import { TradeSideCell, TradeSideHeader } from '../../cells/TradeSide';
import {
  PriceOrMarketCapCell,
  PriceOrMarketCapHeader,
} from '../../cells/PriceOrMarketCap';
import {
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '../../cells/AmountOrUSDAmount';
import {
  WalletAddressCell,
  WalletAddressHeader,
} from '../../cells/WalletAddress';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { useTranslations } from 'next-intl';
import {
  TransactionHashCell,
  TransactionHashHeader,
} from '../../cells/TransactionHash';

export interface TradeBook {
  tradeId: number | string;
  symbol: string;
  timestamp: number;
  isBuy: boolean;
  amountInNative: number;
  amountInUsd: number;
  priceInUsd: number;
  marketCapInUsd: number | undefined;
  makerAddress?: string;
  makerUrl?: string;
  takerAddress?: string;
  takerUrl?: string;
  traderAddress?: string;
  traderUrl?: string;
  txHash?: string;
  txUrl?: string;
}

export function useTradesTableColumns({
  showTrader,
  showTaker,
  showMaker,
}: {
  showTrader: boolean;
  showTaker?: boolean;
  showMaker?: boolean;
}) {
  const t = useTranslations();

  const tradesColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Time')} />,
        cell: (row: TradeBook) => (
          <DateTimeCell unixTimestamp={row.timestamp} format="HH:mm:ss" />
        ),
        disabled: false,
      },
      {
        header: <TradeSideHeader />,
        cell: (row: TradeBook) => <TradeSideCell isBuy={row.isBuy} />,
        disabled: false,
        getRawHeader: () => t('Side'),
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: TradeBook) => (
          <AmountOrUSDAmountCell
            symbol={row.symbol}
            amountUsd={row.amountInUsd}
            amountNative={row.amountInNative}
            isBuy={row.isBuy}
            showProgress={true}
            align="left"
          />
        ),
        disabled: false,
        getRawHeader: () => t('Size'),
      },
      {
        header: <PriceOrMarketCapHeader align="left" />,
        cell: (row: TradeBook) => (
          <PriceOrMarketCapCell
            priceUsd={row.priceInUsd}
            marketCapUsd={row.marketCapInUsd}
            isBuy={row.isBuy}
            align="left"
          />
        ),
        disabled: false,
      },
      {
        header: <WalletAddressHeader title={t('Maker')} align="left" />,
        cell: (row: TradeBook) => (
          <WalletAddressCell
            address={row.makerAddress ?? ''}
            filterKey="makerAddress"
            href={row.makerUrl}
            align="left"
          />
        ),
        disabled: !showMaker,
      },
      {
        header: <WalletAddressHeader title={t('Taker')} align="left" />,
        cell: (row: TradeBook) => (
          <WalletAddressCell
            address={row.takerAddress ?? ''}
            filterKey="takerAddress"
            href={row.takerUrl}
            align="left"
          />
        ),
        disabled: !showTaker,
      },
      {
        header: <WalletAddressHeader title={t('Trader')} align="left" />,
        cell: (row: TradeBook) => (
          <WalletAddressCell
            address={row.traderAddress ?? ''}
            filterKey="traderAddress"
            href={row.traderUrl}
            align="left"
          />
        ),
        disabled: !showTrader,
      },
      {
        header: <TransactionHashHeader align="left" />,
        cell: (row: TradeBook) => (
          <TransactionHashCell
            hash={row.txHash ?? ''}
            href={row.txUrl}
            align="left"
          />
        ),
        disabled: false,
        getRawHeader: () => t('transaction_hash'),
      },
    ].filter((column) => !column.disabled);
  }, [showMaker, showTaker, showTrader, t]);

  return tradesColumns;
}
