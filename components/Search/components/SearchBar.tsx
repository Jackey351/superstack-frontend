// import { Button } from '@/components/ui/button';
// import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';
import React, { FC } from 'react';
import { useSearchContext } from '../context/useSearchContext';
import { useTranslations } from 'next-intl';
import SearchHistory from '../routes/Home/SearchHistory';
import { SearchMode } from '../context/useSearch';
import { AnimatePresence, motion } from 'framer-motion';
// import { useActiveWallet } from '@/context/wallet';
import { truthy } from '@/lib/utils';
import KeyboardShortcutBadge from '@/components/KeyboardShortcutBadge';

const SearchBar: FC = () => {
  // const { wallet } = useActiveWallet();
  const { query, setQuery, mode, setMode } = useSearchContext();
  const t = useTranslations();

  return (
    <div className="flex flex-1 flex-col items-center gap-0">
      <div className="flex w-full items-center gap-2 px-4 py-3">
        <Search className="size-4 text-slate-500" />
        <input
          type="text"
          placeholder={t('Search token or address')}
          className="w-full flex-1 bg-transparent text-base outline-none placeholder:text-slate-500"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
          }}
          autoFocus={false}
        />
        <KeyboardShortcutBadge
          shortcutKey="CLOSE"
          className="mr-8 hidden scale-135 md:flex"
        />
      </div>
      <div className="w-full overflow-hidden">
        <SearchHistory />
        <AnimatePresence initial={false}>
          {query.trim().length === 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div className="scrollbar-hide relative flex overflow-x-auto pt-2 pl-4">
                {[
                  SearchMode.Crypto,
                  SearchMode.Stocks,
                  SearchMode.Commodities,
                  SearchMode.Forex,
                  // (!wallet || !!wallet?.isHyperliquidMainEthereumAddress) &&
                  //   SearchMode.Vaults,
                ]
                  .filter(truthy)
                  .map((item, index) => (
                    <div
                      key={index}
                      className={`relative flex-shrink-0 cursor-pointer px-3 pb-[10px] text-center transition-colors duration-200 hover:text-slate-50 ${
                        mode === item ? 'text-slate-50' : 'text-slate-500'
                      }`}
                      onClick={() => setMode(item)}
                    >
                      {t(item)}
                      {mode === item && (
                        <motion.div
                          className="absolute right-0 bottom-0 left-0 h-px bg-slate-50"
                          layoutId="activeSearchBarTabLine"
                          style={{
                            originY: '0px',
                          }}
                          transition={{
                            type: 'spring',
                            stiffness: 400,
                            damping: 30,
                            mass: 0.5,
                          }}
                        />
                      )}
                    </div>
                  ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SearchBar;
