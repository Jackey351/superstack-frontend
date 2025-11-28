import React, { useState } from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTrigger,
} from '@/components/ui/drawer';
import Superstack from '@/public/superstack.svg';
import { Menu } from 'lucide-react';
import Nav from './Nav';
import SocialLinks from '../Footer/SocialLinks';

const MobileDrawer = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Drawer direction="left" open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger>
        <Menu className="size-5 text-slate-500 lg:hidden" />
      </DrawerTrigger>
      <DrawerContent className="bg-white-100-gradient h-screen! w-[246px]! backdrop-blur-[50px] lg:hidden">
        <DrawerHeader>
          <Superstack className="mt-3 size-36 h-auto" />
        </DrawerHeader>
        <div className="flex h-[calc(100dvh-58px)] flex-col justify-between gap-5 px-4 py-5">
          <Nav onLinkClick={() => setIsOpen(false)} />
          <SocialLinks
            className="grid grid-cols-3 [&>a[data-slot='popover-trigger']]:flex [&>a[data-slot='popover-trigger']]:justify-center [&>a[data-slot='popover-trigger']]:rounded-lg [&>a[data-slot='popover-trigger']]:border [&>a[data-slot='popover-trigger']]:border-white/4 [&>a[data-slot='popover-trigger']]:bg-white/2 [&>a[data-slot='popover-trigger']]:py-2.5 [&>a[data-slot='tooltip-trigger']]:hidden"
            isMobileDrawer
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileDrawer;
