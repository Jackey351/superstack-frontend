import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { spotUniverseByPairNameAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { formatPerpsPriceFixed } from '@/lib/perpsPriceFormatter';
import { useAtomValue } from 'jotai';
import { useCallback, useMemo } from 'react';
import Container from './components/Container';
import { useHyperliquidOrderbook } from './hooks/useHyperliquidOrderbook';

const SpotOrderBook = ({ hidden }: { hidden?: boolean }) => {
  const { tokenId: pairName } = useParsePerpsId();
  const spotUniverse = useAtomValue(spotUniverseByPairNameAtom);

  const [id, displaySymbol, szDecimals] = useMemo(() => {
    const universe = spotUniverse?.[pairName];
    return [
      universe?.name,
      universe?.pair0DisplaySymbol,
      universe?.pair0.szDecimals,
    ];
  }, [pairName, spotUniverse]);

  const formatPrice = useCallback(
    (price: number | string | undefined, useGrouping = true) => {
      return formatPerpsPriceFixed(price, szDecimals, {
        useGrouping,
      });
    },
    [szDecimals],
  );

  const { books, options, optionValue, handleOptionChange } =
    useHyperliquidOrderbook(id ?? '');

  return (
    <Container
      hidden={hidden}
      szDecimals={szDecimals}
      asks={books.asks}
      bids={books.bids}
      wholeSize={books.wholeSize}
      symbol={displaySymbol ?? ''}
      id={id}
      options={options ?? undefined}
      optionValue={optionValue}
      handleOptionChange={handleOptionChange}
      formatPrice={formatPrice}
    />
  );
};

export default SpotOrderBook;
