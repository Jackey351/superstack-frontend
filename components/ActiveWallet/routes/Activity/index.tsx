import React, { useCallback } from 'react';
import ActivityList from './ActivityList';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';

const Activity = () => {
  const t = useTranslations();

  const handleClose = useCallback(() => {
    window.dispatchEvent(new Event('wallet-close'));
  }, []);

  return (
    <div className="flex h-full w-full flex-1 flex-col gap-1 overflow-hidden">
      <div className="border-white-200 relative flex h-14 items-center justify-center border-b">
        {t('Recent Activity')}
        <div
          className="absolute right-4 flex cursor-pointer items-center justify-center rounded-full bg-white/8 p-1.5 transition-colors duration-200 hover:bg-white/20 md:hidden"
          onClick={handleClose}
        >
          <X className="size-5 text-slate-400" />
        </div>
      </div>
      <div className="flex flex-1 flex-col">
        <ActivityList />
      </div>
    </div>
  );
};

export default Activity;
