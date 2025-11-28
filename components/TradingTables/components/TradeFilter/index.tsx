import React, { FC } from 'react';
import CurrentFilters from './CurrentFilters';
import TradeFilterModal from './TradeFilterModal';

const TradeFilter: FC<{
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
  return (
    <div className="flex items-center gap-2">
      <CurrentFilters />
      <TradeFilterModal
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
  );
};

export default TradeFilter;
