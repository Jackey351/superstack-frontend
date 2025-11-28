import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';
import React, { FC } from 'react';

export const BasicNumberHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  title: string;
}> = ({ className, style, align = 'right', title }) => {
  return (
    <span
      className={cn(
        'inline-flex w-full min-w-[100px]',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      {title}
    </span>
  );
};

export const BasicNumberCell: FC<
  {
    align?: 'left' | 'right';
  } & React.ComponentProps<typeof DisplayNumber>
> = ({ className, align = 'right', ...props }) => {
  return (
    <DisplayNumber
      {...props}
      className={cn(
        'flex w-full min-w-[100px] items-center gap-1 text-right text-sm lg:text-xs',
        align === 'left' ? 'justify-start' : 'justify-end',
        className,
      )}
    />
  );
};
