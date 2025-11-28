import React, { FC } from 'react';
import { cn } from '@/lib/utils';
import DisplayNumber from '@/components/DisplayNumber';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';

const ChangesInfo: FC<{
  m15?: number;
  m30?: number;
  h4?: number;
  h24?: number;
  selected?: 'm15' | 'm30' | 'h4' | 'h24';
  onSelect?: (type: 'm15' | 'm30' | 'h4' | 'h24') => void;
  containerClassName?: string;
  itemClassName?: string;
}> = ({
  m15,
  m30,
  h4,
  h24,
  selected,
  onSelect,
  containerClassName,
  itemClassName,
}) => {
  return (
    <div
      className={cn(
        'flex w-full flex-[0_0_56px] items-stretch font-mono text-xs',
        containerClassName,
      )}
    >
      {[
        {
          label: '15M',
          value: m15,
          selected: selected === 'm15',
          key: 'm15' as const,
        },
        {
          label: '30M',
          value: m30,
          selected: selected === 'm30',
          key: 'm30' as const,
        },
        {
          label: '4H',
          value: h4,
          selected: selected === 'h4',
          key: 'h4' as const,
        },
        {
          label: '24H',
          value: h24,
          selected: selected === 'h24',
          key: 'h24' as const,
        },
      ].map((i) => {
        return (
          <div
            key={i.key}
            className={cn(
              'flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 border-r border-white/4',
              i.selected && 'bg-dark-900',
              'hover:bg-dark-950 transition-colors duration-200',
              itemClassName,
            )}
            onClick={() => onSelect?.(i.key)}
          >
            <div className="text-slate-400">{i.label}</div>
            <div
              className={cn(
                i.value === 0 || !i.value
                  ? 'text-slate-500'
                  : i.value > 0
                    ? 'text-green-400'
                    : 'text-red-400',
              )}
            >
              {i.value === undefined ? (
                <DefaultSkeleton innerClassName="w-10" />
              ) : (
                <DisplayNumber suffix="%" amount={i.value * 100} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ChangesInfo;
