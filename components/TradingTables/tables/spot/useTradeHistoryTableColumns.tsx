import { formatPerpsPriceFixed } from '@/lib/perpsPriceFormatter';
import { useAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import {
  amountColTypeAtom,
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '../../cells/AmountOrUSDAmount';
import { BasicNumberCell, BasicNumberHeader } from '../../cells/BasicNumber';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import {
  priceColTypeAtom,
  PriceOrMarketCapCell,
  PriceOrMarketCapHeader,
} from '../../cells/PriceOrMarketCap';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { TradeSideCell, TradeSideHeader } from '../../cells/TradeSide';

export interface TradeHistoryItem {
  symbol: string;
  chain: string;
  imageUrl: string;
  tokenMint: string | undefined;
  timestamp: number;
  isBuy: boolean;
  onClick: () => void;
  amountInNative: number;
  amountInUsd: number;
  priceInUsd: number;
  marketCapInUsd: number | undefined;
  pnlInUsd: number;
}

export function useTradeHistoryTableColumns() {
  const t = useTranslations();
  const [amountColType] = useAtom(amountColTypeAtom);
  const [priceColType] = useAtom(priceColTypeAtom);

  const tradeHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Time')} />,
        cell: (row: TradeHistoryItem) => (
          <DateTimeCell unixTimestamp={row.timestamp} />
        ),
        getRawHeader: () => t('Date'),
        getRawData: (row: TradeHistoryItem) => {
          return new Date(row.timestamp * 1000).toISOString();
        },
      },
      {
        header: <TradeSideHeader />,
        cell: (row: TradeHistoryItem) => <TradeSideCell isBuy={row.isBuy} />,
        getRawHeader: () => t('Side'),
        getRawData: (row: TradeHistoryItem) => {
          return row.isBuy ? t('Buy') : t('Sell');
        },
      },
      {
        header: <TokenNameHeader />,
        cell: (row: TradeHistoryItem) => {
          return (
            <TokenNameCell
              imageUrl={row.imageUrl}
              symbol={row.symbol}
              chain={row.chain}
              onClick={row.onClick}
              tokenMint={row.tokenMint}
            />
          );
        },
        getRawHeader: () => t('Coin'),
        getRawData: (row: TradeHistoryItem) => {
          return row.symbol;
        },
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: TradeHistoryItem) => (
          <AmountOrUSDAmountCell
            symbol={row.symbol}
            amountUsd={row.amountInUsd}
            amountNative={row.amountInNative}
            isBuy={row.isBuy}
            showProgress={false}
            align="left"
          />
        ),
        getRawHeader: () => {
          return amountColType === 'usd' ? 'USD' : 'Size';
        },
        getRawData: (row: TradeHistoryItem) => {
          try {
            return amountColType === 'usd'
              ? `$${formatPerpsPriceFixed(row.amountInUsd, 0)}`
              : row.amountInNative;
          } catch {
            return '';
          }
        },
      },
      {
        header: <PriceOrMarketCapHeader align="left" />,
        cell: (row: TradeHistoryItem) => (
          <PriceOrMarketCapCell
            priceUsd={row.priceInUsd}
            marketCapUsd={row.marketCapInUsd}
            isBuy={row.isBuy}
            align="left"
          />
        ),
        getRawHeader: () => {
          return priceColType === 'mcap' ? 'Market Cap' : 'Price';
        },
        getRawData: (row: TradeHistoryItem) => {
          try {
            return priceColType === 'mcap'
              ? row.marketCapInUsd
                ? `$${row.marketCapInUsd.toFixed(0)}`
                : ''
              : `$${formatPerpsPriceFixed(row.priceInUsd, 0)}`;
          } catch {
            return '';
          }
        },

      },
      {
        header: <BasicNumberHeader title={t('PnL')} align="left" />,
        cell: (row: TradeHistoryItem) => (
          <BasicNumberCell
            prefix="$"
            amount={row.pnlInUsd}
            showSign={true}
            showLTSign={true}
            colored
            align="left"
          />
        ),
        getRawHeader: () => t('PnL'),
        getRawData: (row: TradeHistoryItem) => {
          return `${row.pnlInUsd < 0 ? '-' : row.pnlInUsd > 0 ? '+' : ''}$${Math.abs(row.pnlInUsd)}`;
        },
      },
    ];
  }, [amountColType, priceColType, t]);

  return tradeHistoryColumns;
}
