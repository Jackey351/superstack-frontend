import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useLighter } from '@/services/lighter';
import {
  selectCurrentMarket,
  selectCurrentMarketOrderBookMultiplier,
  selectDisplayOrderBook,
} from '@/services/lighter/selector';
import { lighterPriceFormat, orderbookTick } from '@/services/lighter/utils';
import { useSearchParams } from 'next/navigation';
import { useCallback, useContext, useMemo } from 'react';
import { PerpsContext } from '../../store/perps';
import Container from './components/Container';
import { useHyperliquidOrderbook } from './hooks/useHyperliquidOrderbook';
import { formatPerpsPriceFixed } from '@/lib/perpsPriceFormatter';

const useHyperliquidPerpsOrderbook = (enabled: boolean) => {
  const { tokenId } = useParsePerpsId();

  const { books, options, symbol, optionValue, handleOptionChange } =
    useHyperliquidOrderbook(tokenId, enabled);

  const { universe } = useContext(PerpsContext);
  const szDecimals = useMemo(() => {
    return universe?.szDecimals ?? undefined;
  }, [universe]);

  const formatPrice = useCallback(
    (price: number | string | undefined, useGrouping = true) => {
      return formatPerpsPriceFixed(price, szDecimals, {
        useGrouping,
      });
    },
    [szDecimals],
  );

  return {
    books,
    options,
    symbol,
    optionValue,
    handleOptionChange,
    szDecimals,
    displayName: universe?.displaySymbol,
    formatPrice,
  };
};

const useLighterPerpsOrderbook = () => {
  const currentMarket = useLighter(selectCurrentMarket);

  const options = useMemo(() => {
    return currentMarket
      ? orderbookTick.map((tick) => {
          return {
            key: tick.toString(),
            text: lighterPriceFormat(
              tick * 10 ** -currentMarket.price_decimals,
              currentMarket.price_decimals,
            ),
          };
        })
      : [];
  }, [currentMarket]);

  const books = useLighter((state) =>
    selectDisplayOrderBook(state, {
      count: 50,
    }),
  );

  const formatPrice = useCallback(
    (price: number | string | undefined, useGrouping = true) => {
      if (
        typeof price !== 'number' ||
        typeof currentMarket?.price_decimals !== 'number'
      )
        return price;

      return lighterPriceFormat(
        price,
        currentMarket?.price_decimals,
        useGrouping,
      );
    },
    [currentMarket?.price_decimals],
  );

  const currentMarketOrderBookMultiplier = useLighter(
    selectCurrentMarketOrderBookMultiplier,
  );

  const optionValue = useMemo(() => {
    if (!options.length) return '';
    return (
      options.find(
        (option) => option.key === currentMarketOrderBookMultiplier.toString(),
      )?.key ?? ''
    );
  }, [options, currentMarketOrderBookMultiplier]);

  const handleOptionChange = useCallback(
    (value: string) => {
      if (!currentMarket) return;
      const selectedOption = options.find((option) => option.key === value);
      if (selectedOption) {
        useLighter.setState((state) => {
          state.preferences.orderBookGroupBy[currentMarket.market_id] =
            Number(value);
        });
      }
    },
    [options, currentMarket],
  );

  return {
    options,
    optionValue,
    books,
    formatPrice,
    szDecimals: currentMarket?.size_decimals,
    handleOptionChange,
  };
};

const PerpsOrderBook = ({ hidden }: { hidden?: boolean }) => {
  const searchParams = useSearchParams();
  const provider = searchParams.get('provider');
  const hyperliquidEnabled = provider !== 'lighter' && !hidden;
  const hyperliquidOrderbook = useHyperliquidPerpsOrderbook(hyperliquidEnabled);

  const lighterOrderbook = useLighterPerpsOrderbook();

  const {
    books,
    options,
    symbol,
    optionValue,
    handleOptionChange,
    szDecimals,
    displayName,
    formatPrice,
  } = useMemo(() => {
    if (provider === 'lighter') {
      return {
        ...hyperliquidOrderbook,
        ...lighterOrderbook,
      };
    }
    return hyperliquidOrderbook;
  }, [hyperliquidOrderbook, lighterOrderbook, provider]);

  return (
    <Container
      hidden={hidden}
      szDecimals={szDecimals}
      asks={books.asks}
      bids={books.bids}
      wholeSize={books.wholeSize}
      symbol={symbol}
      displayName={displayName}
      id={symbol}
      options={options ?? undefined}
      optionValue={optionValue}
      handleOptionChange={handleOptionChange}
      formatPrice={formatPrice}
    />
  );
};

export default PerpsOrderBook;
