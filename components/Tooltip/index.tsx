import React, { FC, ReactNode } from 'react';
import {
  Tooltip as TooltipUI,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn, isTabletDevice } from '@/lib/utils';

const Tooltip: FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  contentClassName?: string;
  sideOffset?: number;
}> = ({
  trigger,
  children,
  side = 'top',
  contentClassName,
  open,
  onOpenChange,
  sideOffset = 4,
}) => {
  return (
    <>
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild className="md:hidden">
          {trigger}
        </PopoverTrigger>
        <PopoverContent
          side={side}
          sideOffset={sideOffset}
          className={cn('w-fit p-2 md:hidden', contentClassName)}
        >
          {children}
        </PopoverContent>
      </Popover>
      {isTabletDevice() ? (
        <Popover open={open} onOpenChange={onOpenChange}>
          <PopoverTrigger asChild className="hidden md:flex">
            {trigger}
          </PopoverTrigger>
          <PopoverContent
            side={side}
            sideOffset={sideOffset}
            className={cn('hidden md:flex', contentClassName)}
          >
            {children}
          </PopoverContent>
        </Popover>
      ) : (
        <TooltipProvider>
          <TooltipUI open={open} onOpenChange={onOpenChange}>
            <TooltipTrigger asChild className="hidden select-none md:flex">
              {trigger}
            </TooltipTrigger>
            <TooltipContent
              side={side}
              sideOffset={sideOffset}
              className={cn('hidden md:flex', contentClassName)}
            >
              {children}
            </TooltipContent>
          </TooltipUI>
        </TooltipProvider>
      )}
    </>
  );
};

export default Tooltip;
