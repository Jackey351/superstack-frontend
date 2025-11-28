import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import React, { FC, useState } from 'react';
import PoolSelectTable from './PoolSelectTable';
import { useIsMobile } from '@/hooks/use-mobile';
import PoolSelectList from './PoolSelectList';
import { useTranslations } from 'next-intl';

const PoolSelectModal: FC<{
  trigger: React.ReactNode;
}> = ({ trigger }) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-white-100-gradient border-white-200 flex h-full! w-full! max-w-full! flex-col gap-2 overflow-hidden border px-0 py-4 backdrop-blur-[50px] md:h-[80vh]! md:w-[1024px]! md:max-w-5xl">
        <DialogHeader className="pl-4 text-left md:pl-0">
          <DialogTitle className="text-base font-normal md:px-3">
            {t('Select Markets')}
          </DialogTitle>
          <DialogDescription className="hidden">
            Select the market you want to trade in
          </DialogDescription>
        </DialogHeader>
        {isMobile ? (
          <PoolSelectList setIsOpen={setIsOpen} />
        ) : (
          <PoolSelectTable setIsOpen={setIsOpen} />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PoolSelectModal;
