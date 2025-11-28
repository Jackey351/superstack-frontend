import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { FC } from 'react';

export const Label: FC<{
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}> = ({ children, className, style }) => {
  return (
    <div className={cn('text-sm text-slate-400', className)} style={style}>
      {children}
    </div>
  );
};

export const Value: FC<{
  children: React.ReactNode;
  className?: string;
  isZero?: boolean;
  fontType?: 'mono' | 'sans';
}> = ({ children, className, isZero = false, fontType = 'mono' }) => {
  return (
    <div
      className={cn(
        fontType === 'mono' ? 'font-mono text-[13px]' : 'font-sans text-sm',
        isZero ? 'text-slate-500' : 'text-slate-50',
        className,
      )}
    >
      {children}
    </div>
  );
};

export const RowSkeleton: FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn('w-[120px] opacity-15', className)}>
      <div className="animate-shimmer h-5 w-full rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]" />
    </div>
  );
};

export const Row: FC<{
  label: ReactNode;
  value: ReactNode;
  labelClassName?: string;
  valueClassName?: string;
  className?: string;
  variant?: 'default' | 'fixed';
  labelWidth?: string;
  isZero?: boolean;
  fontType?: 'mono' | 'sans';
  loading?: boolean;
}> = ({
  label,
  value,
  className,
  labelClassName,
  valueClassName,
  variant = 'default',
  labelWidth = '240px',
  isZero = false,
  fontType = 'mono',
  loading = false,
}) => {
  if (variant === 'fixed') {
    return (
      <div className={cn('flex h-4 flex-row items-center', className)}>
        <Label
          className={cn('shrink-0', labelClassName)}
          style={{ width: labelWidth }}
        >
          {label}
        </Label>
        {loading ? (
          <RowSkeleton className={valueClassName} />
        ) : (
          <Value className={valueClassName} isZero={isZero} fontType={fontType}>
            {value}
          </Value>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex h-4 flex-row items-center justify-between',
        className,
      )}
    >
      <Label className={labelClassName}>{label}</Label>
      {loading ? (
        <RowSkeleton className={valueClassName} />
      ) : (
        <Value className={valueClassName} isZero={isZero} fontType={fontType}>
          {value}
        </Value>
      )}
    </div>
  );
};

type RowConfig = {
  label: React.ReactNode;
  value: React.ReactNode;
  variant?: 'default' | 'fixed';
  labelClassName?: string;
  valueClassName?: string;
  isZero?: boolean;
  loading?: boolean;
};

export const createRowConfig = (config: RowConfig, isLoading: boolean) => {
  return {
    label: config.label,
    value: config.value,
    isZero: config.isZero,
    loading: config.loading || isLoading,
    variant: config.variant || 'fixed',
    labelClassName: cn('text-sm', config.labelClassName),
    valueClassName: cn('text-sm', config.valueClassName),
  };
};
