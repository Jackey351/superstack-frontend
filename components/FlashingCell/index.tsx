import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';

import { FC, useEffect } from 'react';

import { useRef } from 'react';

const FlashingCell: FC<{
  value: number;
  className?: string;
  showSign?: boolean;
}> = ({ value, className, showSign }) => {
  const cellRef = useRef<HTMLDivElement>(null);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const el = cellRef.current;
    if (!el) return;

    const handleAnimationEnd = () => {
      el.classList.remove('flash-green', 'flash-red');
    };

    el.addEventListener('animationend', handleAnimationEnd);

    return () => {
      el.removeEventListener('animationend', handleAnimationEnd);
    };
  }, []);

  useEffect(() => {
    if (cellRef.current && value !== prevValueRef.current) {
      cellRef.current.classList.remove('flash-green', 'flash-red');

      if (value > prevValueRef.current) {
        cellRef.current.classList.add('flash-green');
      } else if (value < prevValueRef.current) {
        cellRef.current.classList.add('flash-red');
      }

      prevValueRef.current = value;
    }
  }, [value]);

  return (
    <div className={cn('-mr-1 flex justify-end font-mono text-sm', className)}>
      <div
        ref={cellRef}
        className={cn('m-1', value >= 0 ? 'text-green-400' : 'text-red-400')}
      >
        <DisplayNumber showSign={showSign} suffix="%" amount={value * 100} />
      </div>
    </div>
  );
};

export default FlashingCell;
