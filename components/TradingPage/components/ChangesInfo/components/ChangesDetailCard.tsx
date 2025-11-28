import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';
import React, { FC } from 'react';

export interface ChangesDetail {
  txns: number;
  volumeUsd: number;
  makers: number;
  buys: number;
  sells: number;
  buyers: number;
  sellers: number;
  buyVolumeUsd: number;
  sellVolumeUsd: number;
}

const ChangesDetailCard: FC<{
  className?: string;
  data?: ChangesDetail | null;
}> = ({ className, data }) => {
  if (!data) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex h-[170px] w-full items-stretch justify-between border-t px-3 py-2 text-xs',
        className,
      )}
    >
      <div className="flex flex-1 flex-col gap-5">
        {[
          { label: 'Txns', value: data.txns },
          {
            label: 'Volume',
            value: <DisplayNumber amount={data.volumeUsd} prefix="$" />,
          },
          { label: 'Makers', value: data.makers },
        ].map((i, index) => (
          <div key={index} className="flex flex-col gap-1">
            <div className="text-slate-400">{i.label}</div>
            <div
              className={`font-mono ${
                (typeof i.value === 'number' && i.value === 0) ||
                (i.value &&
                  typeof i.value === 'object' &&
                  i.value.props &&
                  i.value.props.amount === 0)
                  ? 'text-slate-500'
                  : 'text-slate-50'
              }`}
            >
              {i.value}
            </div>
          </div>
        ))}
      </div>
      <div className="bg-dark-900 mx-4 h-full flex-[0_0_1px]" />
      <div className="flex flex-4 flex-col justify-between">
        {[
          {
            labelLeft: 'Buys',
            valueLeft: data.buys,
            labelRight: 'Sells',
            valueRight: data.sells,
            prefix: '',
            format: '0,0',
          },
          {
            labelLeft: 'Buy Vol',
            valueLeft: data.buyVolumeUsd,
            labelRight: 'Sell Vol',
            valueRight: data.sellVolumeUsd,
            prefix: '$',
          },
          {
            labelLeft: 'Buyers',
            valueLeft: data.buyers,
            labelRight: 'Sellers',
            valueRight: data.sellers,
            prefix: '',
            format: '0,0',
          },
        ].map((i, index) => (
          <div key={index} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-slate-400">
              <span>{i.labelLeft}</span>
              <span>{i.labelRight}</span>
            </div>
            <div className="flex items-center justify-between gap-2 font-mono text-slate-50">
              <DisplayNumber
                customFormat={i.format}
                amount={i.valueLeft}
                prefix={i.prefix}
                className={i.valueLeft === 0 ? 'text-slate-500' : ''}
              />
              <DisplayNumber
                customFormat={i.format}
                amount={i.valueRight}
                prefix={i.prefix}
                className={i.valueLeft === 0 ? 'text-slate-500' : ''}
              />
            </div>
            <div className="flex items-center justify-between gap-1">
              <div
                className={`h-1 rounded-full ${i.valueLeft === 0 ? 'bg-dark-500' : 'bg-green-400'}`}
                style={{ flex: i.valueLeft || 1 }}
              />
              <div
                className={`h-1 rounded-full ${i.valueRight === 0 ? 'bg-dark-500' : 'bg-red-400'}`}
                style={{ flex: i.valueRight || 1 }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChangesDetailCard;
