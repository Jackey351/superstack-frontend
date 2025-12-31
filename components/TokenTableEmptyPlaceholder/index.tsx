import { useTranslations } from 'next-intl';
import { FC, ReactElement, ReactNode, useMemo } from 'react';
import { useSearchContext } from '../Search/context/useSearchContext';
import { SearchMode } from '../Search/context/useSearch';

interface EmptyProps {
  title?: string;
  description?: string;
}

const TokenTableEmptyPlaceholder: FC<EmptyProps> = ({
  title = 'No results found',
  description = 'Try adjusting search and try again',
}) => {
  const t = useTranslations();
  const { searchResult, mode, setMode, cryptoSubMode, setCryptoSubMode } =
    useSearchContext();

  const results = useMemo(() => {
    const map: Record<string, (chunks: ReactNode) => ReactElement> = {};

    // Build list of available results excluding current view
    const availableResults: Array<{
      key: string;
      length: number;
      mode: SearchMode;
      subMode?: 'spot' | 'perps';
    }> = [];

    // Check Spot results (only if not currently viewing)
    if (mode !== SearchMode.Crypto || cryptoSubMode !== 'spot') {
      if (searchResult.crypto.spotsData.length > 0) {
        availableResults.push({
          key: 'Spot',
          length: searchResult.crypto.spotsData.length,
          mode: SearchMode.Crypto,
          subMode: 'spot',
        });
      }
    }

    // Check Perps results (only if not currently viewing)
    if (mode !== SearchMode.Crypto || cryptoSubMode !== 'perps') {
      if (searchResult.crypto.perpsData.length > 0) {
        availableResults.push({
          key: 'Perps',
          length: searchResult.crypto.perpsData.length,
          mode: SearchMode.Crypto,
          subMode: 'perps',
        });
      }
    }

    // Check Stocks results (only if not currently viewing)
    if (mode !== SearchMode.Stocks) {
      if (searchResult.stocks.stocksData.length > 0) {
        availableResults.push({
          key: 'Stocks',
          length: searchResult.stocks.stocksData.length,
          mode: SearchMode.Stocks,
        });
      }
    }

    // Check Commodities results (only if not currently viewing)
    if (mode !== SearchMode.Commodities) {
      if (searchResult.commodities.commoditiesData.length > 0) {
        availableResults.push({
          key: 'Commodities',
          length: searchResult.commodities.commoditiesData.length,
          mode: SearchMode.Commodities,
        });
      }
    }

    // Check Forex results (only if not currently viewing)
    if (mode !== SearchMode.Forex) {
      if (searchResult.forex.forexData.length > 0) {
        availableResults.push({
          key: 'Forex',
          length: searchResult.forex.forexData.length,
          mode: SearchMode.Forex,
        });
      }
    }

    // Check Vaults results (only if not currently viewing)
    if (mode !== SearchMode.Vaults) {
      if (searchResult.vaults.vaultsData.length > 0) {
        availableResults.push({
          key: 'Vaults',
          length: searchResult.vaults.vaultsData.length,
          mode: SearchMode.Vaults,
        });
      }
    }

    if (availableResults.length > 1) {
      availableResults.forEach((result, index) => {
        map[`s${index + 1}`] = (chunks) => (
          <span
            className="text-blue cursor-pointer"
            onClick={() => {
              setMode(result.mode);
              if (result.subMode) {
                setCryptoSubMode(result.subMode);
              }
            }}
          >
            {result.length} {result.key} {chunks}
          </span>
        );
      });
      return t.rich('view_2_results', map);
    } else if (availableResults.length === 1) {
      const result = availableResults[0];
      map[`s`] = (chunks) => (
        <span
          className="text-blue cursor-pointer"
          onClick={() => {
            setMode(result.mode);
            if (result.subMode) {
              setCryptoSubMode(result.subMode);
            }
          }}
        >
          {result.length} {result.key} {chunks}
        </span>
      );
      return t.rich('view_1_result', map);
    }
  }, [mode, cryptoSubMode, searchResult, setMode, setCryptoSubMode, t]);

  return (
    <div className="relative flex h-full flex-col">
      <div
        className={`absolute inset-0 flex h-[156px] flex-col items-center justify-center gap-2 overflow-hidden`}
      >
        <div className="text-sm">{title}</div>
        <div className="text-xs text-slate-500">{description}</div>
        <div className="text-xs text-slate-500">{results}</div>
      </div>
    </div>
  );
};

export default TokenTableEmptyPlaceholder;
