import { cn } from '@/lib/utils';
import { atom } from 'jotai';
import { RefreshCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';

export const sizeColTypeAtom = atom<'size' | 'value'>('size');

export const SizeOrVauleHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  sizeColType: 'size' | 'value';
  onSizeColTypeChange: (sizeColType: 'size' | 'value') => void;
}> = ({
  className,
  style,
  align = 'right',
  sizeColType,
  onSizeColTypeChange,
}) => {
  const t = useTranslations();

  return (
    <div
      className={cn(
        'group flex w-full min-w-[100px] items-center gap-1',
        align === 'left' ? 'justify-start' : 'justify-end',
        className,
      )}
      style={style}
    >
      <span
        className="cursor-pointer transition-colors duration-200 group-hover:text-slate-50"
        onClick={() =>
          onSizeColTypeChange(sizeColType === 'size' ? 'value' : 'size')
        }
      >
        {sizeColType === 'size' ? t('Size') : t('Value')}
      </span>
      <RefreshCcw
        className="size-3 cursor-pointer text-slate-500 transition-colors duration-200 group-hover:text-slate-50"
        onClick={() =>
          onSizeColTypeChange(sizeColType === 'size' ? 'value' : 'size')
        }
      />
    </div>
  );
};

// export const SizeOrVauleCell: FC<{
//   className?: string;
//   style?: React.CSSProperties;
//   align?: 'left' | 'right';
//   amountNative: number;
//   amountUsd: number;
// }> = ({ className, style, align = 'right', amountNative, amountUsd }) => {
//   const [sizeColType] = useAtom(sizeColTypeAtom);

//   if (sizeColType === 'value' && typeof amountUsd !== 'number') {
//     return (
//       <span
//         className={cn(
//           'flex w-full min-w-[100px] items-center gap-1 text-xs',
//           align === 'left' ? 'justify-start' : 'justify-end',
//           align === 'left' ? 'text-left' : 'text-right',
//           className,
//         )}
//         style={style}
//       >
//         -
//       </span>
//     );
//   }
//   return (
//     <DisplayNumber
//       amount={sizeColType === 'size' ? amountNative : (amountUsd ?? 0)}
//       prefix="$"
//       className={cn(
//         'inline-flex w-full min-w-[100px]',
//         align === 'left' ? 'justify-start' : 'justify-end',
//         align === 'left' ? 'text-left' : 'text-right',
//         className,
//       )}
//       style={style}
//     />
//   );
// };
