import React from 'react';
import Logo from '@/public/logo.svg';
import { cn } from '@/lib/utils';
import { LoaderIcon } from 'lucide-react';

const Loading = () => {
  return (
    <div
      className={cn(
        'flex h-full flex-col items-center justify-center px-4 pt-8 pb-4',
      )}
    >
      <Logo className="text-brand-primary mb-7 w-55" />
      <div className="flex w-full flex-1 items-center justify-center">
        <LoaderIcon className="size-6 animate-spin text-slate-500" />
      </div>
    </div>
  );
};

export default Loading;
