import Tooltip from '@/components/Tooltip';
import { cn } from '@/lib/utils';
import React, { FC } from 'react';
import PeopleIcon from '@/public/person.svg';
import DevHoldIcon from '@/public/dev_holding.svg';
// import DevSoldIcon from '@/public/dev_sold.svg';
import LocationIcon from '@/public/location.svg';
import numbro from 'numbro';
// import InsiderIcon from '@/public/insider.svg';
// import BundleIcon from '@/public/bundle.svg';
// import DexScreenerIcon from '@/public/dex_screener.svg';

const Stats: FC<{
  top10Holders: number;
  numHolders: number;
  devHolders: number;
  devSold: number;
  sniperHolding: number;
  // insiders: number;
}> = ({
  top10Holders,
  // numHolders,
  devHolders,
  // devSold,
  sniperHolding,
}) => {
  return (
    <div className="flex items-center gap-3 text-xs">
      <Tooltip
        trigger={
          <div
            className={cn(
              'flex items-center gap-1 text-green-400',
              top10Holders > 0.15 ? 'text-red-400' : 'text-green-400',
            )}
          >
            <PeopleIcon className="size-4" />
            <span className="mt-0.5 font-mono">
              {numbro(top10Holders).format({
                output: 'percent',
                mantissa: 0,
              })}
            </span>
          </div>
        }
      >
        Top 10 holders
      </Tooltip>
      <Tooltip
        trigger={
          <div
            className={cn(
              'flex items-center gap-1 text-green-400',
              devHolders > 0.5 ? 'text-red-400' : 'text-green-400',
            )}
          >
            <DevHoldIcon className="size-4" />
            <span className="mt-0.5 font-mono">
              {numbro(devHolders).format({
                output: 'percent',
                mantissa: 2,
                trimMantissa: true,
              })}
            </span>
          </div>
        }
      >
        % Dev holding
      </Tooltip>
      <Tooltip
        trigger={
          <div
            className={cn(
              'flex items-center gap-1 text-green-400',
              sniperHolding >= 0.1 ? 'text-red-400' : 'text-green-400',
            )}
          >
            <LocationIcon className="size-3.5" />
            <span className="mt-0.5 font-mono">
              {numbro(sniperHolding).format({
                output: 'percent',
                mantissa: 2,
                trimMantissa: true,
              })}
            </span>
          </div>
        }
      >
        Snipers Holding
      </Tooltip>
      {/* <Tooltip
        trigger={
          <div className="flex items-center gap-1 text-red-400">
            <InsiderIcon className="size-4" />
            <span className="">{insiders}</span>
          </div>
        }
      >
        Insiders
      </Tooltip> */}
    </div>
  );
};

export default Stats;
