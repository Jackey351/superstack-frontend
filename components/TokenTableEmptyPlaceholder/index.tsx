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
  const { searchResult, mode, setMode } = useSearchContext();

  const results = useMemo(() => {
    delete searchResult[mode as keyof typeof searchResult];
    delete searchResult['Pools' as keyof typeof searchResult];
    const map: Record<string, (chunks: ReactNode) => ReactElement> = {};

    const filteredList = Object.entries(searchResult).filter(([key, value]) => {
      const length = (
        value[
          `${key === 'Crypto' ? 'spots' : key.toLowerCase()}Data` as keyof typeof value
        ] as unknown as []
      )?.length;
      (value as unknown as { length: number }).length = length;
      (value as unknown as { mode: SearchMode }).mode = (
        key === 'Crypto' ? 'Spots' : key
      ) as SearchMode;
      return length > 0;
    });

    if (filteredList.length > 1) {
      filteredList.map(([key, value], index) => {
        map[`s${index + 1}`] = (chunks) => (
          <span
            className="text-blue cursor-pointer"
            onClick={() =>
              setMode(
                SearchMode[
                  (value as unknown as { mode: SearchMode })
                    .mode as keyof typeof SearchMode
                ],
              )
            }
          >
            {(value as unknown as { length: number }).length} {key} {chunks}
          </span>
        );
      });
      return t.rich('view_2_results', map);
    } else if (filteredList.length === 1) {
      filteredList.map(([key, value]) => {
        map[`s`] = (chunks) => (
          <span
            className="text-blue cursor-pointer"
            onClick={() =>
              setMode(
                SearchMode[
                  (value as unknown as { mode: SearchMode })
                    .mode as keyof typeof SearchMode
                ],
              )
            }
          >
            {(value as unknown as { length: number }).length} {key} {chunks}
          </span>
        );
      });
      return t.rich('view_1_result', map);
    }
  }, [mode, searchResult, setMode, t]);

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
