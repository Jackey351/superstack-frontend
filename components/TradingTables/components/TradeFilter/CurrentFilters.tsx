import React, { ReactNode } from 'react';
import { useTradeFilter } from '../../hooks/useTradeFilter';
import { formatAddress } from '../../cells/WalletAddress';
import { X } from 'lucide-react';
import numbro from 'numbro';

const CurrentFilters = () => {
  const { filterData, applyTradeFilter } = useTradeFilter();

  let maker: ReactNode = null;
  if (filterData.makerAddress) {
    maker = (
      <div className="bg-white-300 border-white-100 flex h-6.5 items-center gap-1 rounded-md border px-2">
        <span className="text-xs whitespace-nowrap">
          Maker: {formatAddress(filterData.makerAddress)}
        </span>
        <X
          className="size-3 cursor-pointer text-slate-500 hover:text-slate-50"
          onClick={() => {
            applyTradeFilter((prev) => ({ ...prev, makerAddress: '' }));
          }}
        />
      </div>
    );
  }
  let taker: ReactNode = null;
  if (filterData.takerAddress) {
    taker = (
      <div className="bg-white-300 border-white-100 flex h-6.5 items-center gap-1 rounded-md border px-2">
        <span className="text-xs whitespace-nowrap">
          Taker: {formatAddress(filterData.takerAddress)}
        </span>
        <X
          className="size-3 cursor-pointer text-slate-500 hover:text-slate-50"
          onClick={() => {
            applyTradeFilter((prev) => ({ ...prev, takerAddress: '' }));
          }}
        />
      </div>
    );
  }
  let trader: ReactNode = null;
  if (filterData.traderAddress) {
    trader = (
      <div className="bg-white-300 border-white-100 flex h-6.5 items-center gap-1 rounded-md border px-2">
        <span className="text-xs whitespace-nowrap">
          Trader: {formatAddress(filterData.traderAddress)}
        </span>
        <X
          className="size-3 cursor-pointer text-slate-500 hover:text-slate-50"
          onClick={() => {
            applyTradeFilter((prev) => ({ ...prev, traderAddress: '' }));
          }}
        />
      </div>
    );
  }
  let holder: ReactNode = null;
  if (filterData.holderAddress) {
    holder = (
      <div className="bg-white-300 border-white-100 flex h-6.5 items-center gap-1 rounded-md border px-2">
        <span className="text-xs whitespace-nowrap">
          Holder: {formatAddress(filterData.holderAddress)}
        </span>
        <X
          className="size-3 cursor-pointer text-slate-500 hover:text-slate-50"
          onClick={() => {
            applyTradeFilter((prev) => ({ ...prev, holderAddress: '' }));
          }}
        />
      </div>
    );
  }
  let usdAmount: ReactNode = null;
  let usdAmountText = '';
  let minUsdAmount = filterData.minUsdAmount;
  let maxUsdAmount = filterData.maxUsdAmount;
  if (minUsdAmount) {
    minUsdAmount = numbro(minUsdAmount).format({
      thousandSeparated: true,
      mantissa: 2,
      trimMantissa: true,
      average: true,
    });
  }
  if (maxUsdAmount) {
    maxUsdAmount = numbro(maxUsdAmount).format({
      thousandSeparated: true,
      mantissa: 2,
      trimMantissa: true,
      average: true,
    });
  }
  if (minUsdAmount && !maxUsdAmount) {
    usdAmountText = `>= $${minUsdAmount}`;
  }
  if (maxUsdAmount && !minUsdAmount) {
    usdAmountText = `<= $${maxUsdAmount}`;
  }
  if (minUsdAmount && maxUsdAmount) {
    usdAmountText = `$${minUsdAmount} - $${maxUsdAmount}`;
  }
  if (usdAmountText) {
    usdAmount = (
      <div className="bg-white-300 border-white-100 flex h-6.5 items-center gap-1 rounded-md border px-2">
        <span className="text-xs whitespace-nowrap">{usdAmountText}</span>
        <X
          className="size-3 cursor-pointer text-slate-500 hover:text-slate-50"
          onClick={() => {
            applyTradeFilter((prev) => ({
              ...prev,
              minUsdAmount: '',
              maxUsdAmount: '',
            }));
          }}
        />
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      {maker}
      {taker}
      {trader}
      {holder}
      {usdAmount}
    </div>
  );
};

export default CurrentFilters;
