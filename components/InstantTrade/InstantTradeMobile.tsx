'use client';

import React, { FC, useEffect, useState } from 'react';
import OpenSection from './components/OpenSection';
import CloseSection from './components/CloseSection';
import { TradeIntent } from '@/services/OrderService/types';

interface InstantTradeMobileProps {
  onMoreClick: (tabType: TradeIntent) => void;
}

const InstantTradeMobile: FC<InstantTradeMobileProps> = () => {
  const [tabType] = useState<TradeIntent>(TradeIntent.Open);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return null;
  }

  // const extraButton = (
  //   <div
  //     className="bg-dark-800 flex h-9 w-9 cursor-pointer items-center justify-center gap-[1px] rounded-md"
  //     onClick={() => {
  //       onMoreClick(tabType);
  //     }}
  //   >
  //     <div className="h-1 w-1 rounded-full bg-slate-400"></div>
  //     <div className="h-1 w-1 rounded-full bg-slate-400"></div>
  //     <div className="h-1 w-1 rounded-full bg-slate-400"></div>
  //   </div>
  // );

  // const tabs = (
  //   <div className="flex items-center">
  //     {Object.values(BuyType).map((type) => (
  //       <button
  //         key={type}
  //         className={cn(
  //           'flex h-8 w-[56px] cursor-pointer items-center justify-center rounded-md text-sm text-slate-500',
  //           {
  //             'bg-[#FF5765] font-medium text-black':
  //               tabType === type && type === BuyType.SELL,
  //             'bg-[#00CC81] font-medium text-black':
  //               tabType === type && type === BuyType.BUY,
  //           },
  //         )}
  //         onClick={() => setTabType(type)}
  //       >
  //         {type}
  //       </button>
  //     ))}
  //   </div>
  // );

  if (tabType === TradeIntent.Open) {
    return (
      <div className="bg-dark-950 border-t px-3 pt-3">
        <OpenSection isInstantTradeMinimized={false} showPresetSelector />
      </div>
    );
  }

  return (
    <div className="bg-dark-950 border-t px-3 pt-3">
      <CloseSection isInstantTradeMinimized={false} showPresetSelector />
    </div>
  );
};

export default InstantTradeMobile;
