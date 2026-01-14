'use client';

import React, { useState } from 'react';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Settings, X } from 'lucide-react';
import QuickBuy from '@/components/QuickBuy';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface Props {
  className?: string;
}

const SettingsDrawer = ({ className }: Props) => {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const handleOpenChange = (open: boolean) => {
    setOpen(open);
  };

  return (
    <Drawer
      open={open}
      onOpenChange={handleOpenChange}
      direction={isMobile ? 'bottom' : 'right'}
    >
      <DrawerTrigger asChild>
        <button
          className={cn(
            'border-dark-700 bg-dark-800 hover:bg-dark-700 relative flex h-7 cursor-pointer items-center justify-center gap-2 rounded-md border px-1.5 text-xs transition-colors duration-200',
            className,
          )}
        >
          <Settings className="size-4 flex-shrink-0 text-slate-50" />
        </button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full flex-1 flex-col overflow-hidden">
          <DrawerHeader className="flex h-12 items-center justify-center border-b p-4">
            <DrawerTitle className="w-full">
              <div className="flex items-center justify-center gap-2">
                <Settings className="size-4 flex-shrink-0" />
                <span className="mt-0.5 font-medium">Settings</span>
                <DrawerClose asChild>
                  <X className="ml-auto size-4 cursor-pointer text-slate-500" />
                </DrawerClose>
              </div>
            </DrawerTitle>
          </DrawerHeader>
          <div className="flex flex-col py-4">
            <QuickBuy
              type="buy"
              className="flex-1 border-none"
              labelClassName="h-10 bg-transparent text-base"
              inputWrapperClassName="flex-[0_0_130px] h-10 ml-auto rounded-md border text-base mr-4"
            />
            {/* <QuickBuy
                type="sell"
                className="border-none flex-1"
                labelClassName="h-10 bg-transparent text-sm"
                inputWrapperClassName="flex-[0_0_130px] h-10 ml-auto rounded-md border text-sm"
              /> */}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default SettingsDrawer;
