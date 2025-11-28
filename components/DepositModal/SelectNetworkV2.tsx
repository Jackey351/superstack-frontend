import React from 'react';
import IconHyperliquid from '@/public/hyperliquid.svg';
import IconLighter from '@/public/lighter.svg';
import { useSetAtom } from 'jotai';
import {
  DepositStep,
  depositStepAtom,
  NetworkV2,
  networkV2Atom,
} from './store';

export const SelectNetworkV2 = () => {
  const setDepositStep = useSetAtom(depositStepAtom);
  const setNetworkV2 = useSetAtom(networkV2Atom);

  const networkList = [
    { name: NetworkV2.Hypercore, logo: <IconHyperliquid /> },
    { name: NetworkV2.Lighter, logo: <IconLighter className="size-15" /> },
  ];

  return (
    <div className="flex gap-4 p-5">
      {networkList.map((item, index) => (
        <div
          key={index}
          className="flex h-[171px] w-[173px] flex-1 cursor-pointer flex-col items-center justify-center gap-4 rounded-[20px] border border-white/4 bg-white/4"
          onClick={() => {
            setDepositStep(DepositStep.WALLET_SELECTION);
            setNetworkV2(item.name);
          }}
        >
          <div>{item.logo}</div>
          <div>{item.name}</div>
        </div>
      ))}
    </div>
  );
};

export default SelectNetworkV2;
