'use client';

import { FC, useMemo, useState } from 'react';
import FilterContent from './FilterContent';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ListFilter } from 'lucide-react';
import { TradeType } from './formSchema';
import { useTradeFilter } from '../../hooks/useTradeFilter';
import { useTranslations } from 'next-intl';

const TradeFilterModal: FC<{
  showTypeFilter: boolean;
  showUSDAmountFilter?: boolean;
  showNotionalFilter?: boolean;
  showEntryPriceFilter?: boolean;
  showMakerAddressFilter?: boolean;
  showTakerAddressFilter?: boolean;
  showTraderAddressFilter?: boolean;
  showHolderAddressFilter?: boolean;
}> = ({
  showTypeFilter,
  showUSDAmountFilter,
  showNotionalFilter,
  showEntryPriceFilter,
  showMakerAddressFilter,
  showTakerAddressFilter,
  showTraderAddressFilter,
  showHolderAddressFilter,
}) => {
  const [open, setOpen] = useState(false);
  const { filterData } = useTradeFilter();
  const t = useTranslations();

  const handleClose = () => {
    setOpen(false);
  };
  const badgeNumber = useMemo(() => {
    let count = 0;
    if (filterData.type !== TradeType.ALL) {
      count++;
    }
    if (filterData.minUsdAmount !== '' || filterData.maxUsdAmount !== '') {
      count++;
    }
    if (filterData.makerAddress) {
      count++;
    }
    return count;
  }, [filterData]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="bg-white-300 border-white-100 flex cursor-pointer items-center gap-1 rounded-md border p-1 hover:bg-white/8">
          <ListFilter className="h-3.5 w-3.5 text-slate-200 transition-colors duration-200 hover:text-slate-50" />
          {badgeNumber > 0 ? (
            <div className="flex h-4 w-4 items-center justify-center rounded-xs bg-[#0092FF]/80 text-xs text-slate-50">
              {badgeNumber}
            </div>
          ) : null}
        </div>
      </DialogTrigger>
      <DialogContent className="bg-white-100-gradient border-white-200 w-full max-w-[400px]! gap-0 border border-none p-0 backdrop-blur-[50px]">
        <DialogHeader className="border-white-200 flex h-[52px] justify-center border-b">
          <DialogTitle className="ml-4">
            <div className="flex items-center gap-2">
              <ListFilter className="size-4 flex-shrink-0" />
              <span className="text-base font-medium text-slate-50">
                {t('Trade Filter')}
              </span>
            </div>
          </DialogTitle>
        </DialogHeader>
        <div className="flex w-full flex-col overflow-y-auto">
          <FilterContent
            onClose={handleClose}
            showTypeFilter={showTypeFilter}
            showUSDAmountFilter={showUSDAmountFilter}
            showNotionalFilter={showNotionalFilter}
            showEntryPriceFilter={showEntryPriceFilter}
            showMakerAddressFilter={showMakerAddressFilter}
            showTakerAddressFilter={showTakerAddressFilter}
            showTraderAddressFilter={showTraderAddressFilter}
            showHolderAddressFilter={showHolderAddressFilter}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TradeFilterModal;
