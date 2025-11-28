import React, { FC } from 'react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { PerpShare, PerpsAccountShare, SpotShare } from './types';
import PnLCard from './PnLCard';
import { PNLShareProvider } from './context';
import BackgroundSelect from './BackgroundSelect';
import Actions from './Actions';
import TimeRangeSelect from './TimeRangeSelect';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '../ui/drawer';
import { useTranslations } from 'next-intl';
import { useIsMobile } from '@/hooks/use-mobile';

const PNLShare: FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  data: PerpShare | PerpsAccountShare | SpotShare;
}> = ({ open, onOpenChange, trigger, data }) => {
  const t = useTranslations();
  const isMobile = useIsMobile();

  const content = (
    <div className="flex w-full flex-col items-center justify-center px-4 py-2 md:px-0 md:py-0">
      <PnLCard />
      <BackgroundSelect />
      <div className="flex w-full flex-col justify-between gap-4 overflow-x-hidden pt-2 md:flex-row md:items-center">
        <TimeRangeSelect />
        <Actions />
      </div>
    </div>
  );
  return (
    <PNLShareProvider data={data}>
      {isMobile ? (
        <Drawer open={open} onOpenChange={onOpenChange}>
          <DrawerTrigger asChild>{trigger}</DrawerTrigger>
          <DrawerContent className="bg-[#11141b]">
            <DrawerHeader className="pb-0">
              <DrawerTitle className="text-lg font-normal">
                {t('Share PnL')}
              </DrawerTitle>
            </DrawerHeader>
            {content}
          </DrawerContent>
        </Drawer>
      ) : (
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogTrigger asChild>{trigger}</DialogTrigger>
          <DialogContent
            onOpenAutoFocus={(e) => e.preventDefault()}
            hideCloseButton
            className={cn(
              'flex-col items-center justify-center gap-2',
              'bg-white-100-gradient border-white-200 flex w-[608px]! max-w-[608px]! px-5 py-4 backdrop-blur-[50px]',
            )}
          >
            {content}
          </DialogContent>
        </Dialog>
      )}
    </PNLShareProvider>
  );
};

export default PNLShare;
