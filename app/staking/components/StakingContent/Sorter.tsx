import React, { FC } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowDown, ArrowUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export enum StakingSorter {
  TotalStaked = 'Total Staked',
  EstimatedAPR = 'Estimated APR',
  Uptime = 'Uptime',
  Commission = 'Commission',
}

const Sorter: FC<{
  currentSorter: StakingSorter;
  currentSortDirection: 'asc' | 'desc';
  setSortDirection: (direction: 'asc' | 'desc') => void;
  setSorter: (sorter: StakingSorter) => void;
}> = ({ currentSorter, currentSortDirection, setSorter, setSortDirection }) => {
  const t = useTranslations();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className="flex h-8! items-center gap-1 text-sm"
          variant="secondary"
        >
          {currentSortDirection === 'asc' ? (
            <ArrowUp className="size-4" />
          ) : (
            <ArrowDown className="size-4" />
          )}
          <span>{t(currentSorter)}</span>
          <ChevronDown className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        className={cn(
          'bg-white-300 border border-white/2',
          'data-[state=open]:animate-in data-[state=closed]:animate-out',
          'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
          'data-[side=bottom]:slide-in-from-top-2',
          'backdrop-blur-[50px]',
        )}
      >
        {Object.values(StakingSorter).map((sorter) => (
          <DropdownMenuItem
            key={sorter}
            className="pr-2 hover:bg-transparent! focus:bg-transparent!"
          >
            <div className="flex w-[160px] items-center justify-between gap-1">
              <span>{t(sorter)}</span>
              <div className="flex items-center gap-2">
                <Button
                  variant={
                    currentSorter === sorter && currentSortDirection === 'asc'
                      ? 'text'
                      : 'grayText'
                  }
                  className="size-5 px-0 py-0"
                  onClick={() => {
                    setSorter(sorter);
                    setSortDirection('asc');
                  }}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant={
                    currentSorter === sorter && currentSortDirection === 'desc'
                      ? 'text'
                      : 'grayText'
                  }
                  className="hover:text-brand-primary! size-5 px-0 py-0"
                  onClick={() => {
                    setSorter(sorter);
                    setSortDirection('desc');
                  }}
                >
                  <ArrowDown />
                </Button>
              </div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Sorter;
