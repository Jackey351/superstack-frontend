import { Button } from '@/components/ui/button';
import React, {
  useCallback,
  useContext,
  useRef,
  useState,
  useEffect,
} from 'react';
import { useSearchHistory } from '../../context/useSearchHistory';
import Link from 'next/link';
import PerpsIcon from '@/components/PerpsIcon';
import {
  SearchContext,
  SearchHistory as SearchHistoryItem,
} from '../../context';
import TokenAvatar from '@/components/TokenAvatar';
import VaultIcon from '@/public/vault.svg';
import StakingIcon from '@/public/validator.svg';
import { useTranslations } from 'next-intl';

const SearchHistory = () => {
  const { history, clearHistory } = useSearchHistory();
  const { onClose } = useContext(SearchContext);
  const t = useTranslations();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showFade, setShowFade] = useState(false);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const checkFade = () => {
      const hasMoreToScroll =
        container.scrollLeft + container.clientWidth <
        container.scrollWidth - 2;
      setShowFade(hasMoreToScroll);
    };

    checkFade();
    container.addEventListener('scroll', checkFade);
    window.addEventListener('resize', checkFade);
    return () => {
      container.removeEventListener('scroll', checkFade);
      window.removeEventListener('resize', checkFade);
    };
  }, [history]);

  const renderAvatar = useCallback((item: SearchHistoryItem) => {
    if (item.perpsIconName) {
      return (
        <PerpsIcon
          coin={item.perpsIconName}
          className="size-4 flex-shrink-0 rounded-full"
        />
      );
    } else if (item.type === 'vault') {
      return <VaultIcon className="size-4 flex-shrink-0" />;
    } else if (item.type === 'validator') {
      return <StakingIcon className="size-3 flex-shrink-0" />;
    }
    return (
      <TokenAvatar
        tokenMint={item.url?.match(/[^/]+$/)?.[0] ?? item.url}
        src={item.image}
        alt={item.title}
        chain={item.chain}
        className="size-4 flex-shrink-0 rounded-full"
        defaultImgClassName="text-[10px]"
        imageWrapperStyle={{
          width: 16,
          height: 16,
        }}
        searchClassName="hidden"
        hideSubAvatar={true}
      />
    );
  }, []);

  if (history.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col">
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 px-4 pt-1 pb-2">
          <div className="relative min-w-0 flex-1">
            <div
              ref={scrollContainerRef}
              className="hide-scrollbar flex gap-2 overflow-x-auto pr-2"
            >
              {history
                .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
                .map((item, index) => (
                  <Link
                    href={item.url}
                    key={index}
                    onClick={onClose}
                    className="border-white-100 flex h-7 items-center gap-2 rounded-full border bg-white/8 px-3 transition-colors duration-200 hover:bg-white/10"
                  >
                    {renderAvatar(item)}
                    <div className="flex items-center gap-1 overflow-hidden text-ellipsis whitespace-nowrap">
                      <span className="text-sm">
                        {item.type === 'perps' && item.title.includes(':')
                          ? item.title.split(':')[1]
                          : item.title}
                      </span>
                      {item.subTitle && (
                        <span className="text-sm text-[#FFBF00]">
                          {item.subTitle}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
            </div>
            <div
              className={`pointer-events-none absolute top-0 right-0 h-full w-16 bg-gradient-to-l from-[#1a1a1a] to-transparent transition-opacity duration-125 ${showFade ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>
          <Button
            variant="blue"
            className="h-7 w-12 flex-shrink-0 gap-0 rounded-lg px-1.5 text-xs"
            onClick={clearHistory}
          >
            {t('Clear')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SearchHistory;
