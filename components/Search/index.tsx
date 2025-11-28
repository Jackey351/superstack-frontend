'use client';

import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import SearchLogo from '@/public/search.svg';
import { atom, useAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import Content from './Content';
import { IS_PROD_UAT_ENV } from '@/constants';
import { useSpotInitialQuery } from './hooks/useQuerySpotData';

export const isSearchOpenAtom = atom(false);

const SearchModal = () => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useAtom(isSearchOpenAtom);

  useSpotInitialQuery('hypercore');
  useSpotInitialQuery('solana', !IS_PROD_UAT_ENV);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      } else if (event.key === '/') {
        event.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="border-white-100 bg-white-300 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border transition-colors duration-200 select-none hover:bg-white/8 md:h-8 md:w-8 lg:w-auto lg:gap-2 lg:px-3">
          <SearchLogo className="h-3.5 w-3.5 text-slate-50 lg:text-slate-500" />
          <div className="hidden overflow-hidden pr-1 text-sm text-ellipsis whitespace-nowrap text-slate-500 xl:block">
            {t('Search token or address')}
          </div>
          <div className="hidden overflow-hidden pr-1 text-sm text-ellipsis whitespace-nowrap text-slate-500 lg:block xl:hidden">
            {t('Search')}
          </div>
          <div className="hidden items-center justify-center rounded-md border border-white/10 px-1.5 text-xs text-slate-500 lg:flex">
            /
          </div>
        </div>
      </DialogTrigger>
      <Content onClose={() => setIsOpen(false)} isOpen={isOpen} />
    </Dialog>
  );
};

export default SearchModal;
