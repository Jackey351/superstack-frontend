'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import WatchListView from './WatchListView';
import StarLogo from '@/public/star.svg';

const WatchlistModal = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <StarLogo className="size-6 flex-[0_0_24px]" />
      </DialogTrigger>
      <DialogContent className="w-[720px]! max-w-none! gap-0 border-none p-0">
        <DialogHeader className="flex h-[56px] justify-center border-b border-white/10">
          <DialogTitle className="ml-4">Watchlist</DialogTitle>
        </DialogHeader>
        <WatchListView />
      </DialogContent>
    </Dialog>
  );
};

export default WatchlistModal;
