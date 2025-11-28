import React from 'react';
import { usePNLShareContext } from './context';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

const TimeRangeSelect = () => {
  const { data } = usePNLShareContext();

  if (data.type !== 'perpsAccount' && data.type !== 'spotAccount') {
    return null;
  }

  return (
    <div className="flex flex-1 gap-2 overflow-x-auto">
      {data.timeRanges.map((timeRange) => (
        <Button
          key={timeRange}
          size="sm"
          variant={timeRange === data.currentTimeRange ? 'secondary' : 'ghost'}
          onClick={() => data.onTimeRangeChange(timeRange)}
          className={cn(
            timeRange !== data.currentTimeRange && 'text-slate-500',
          )}
        >
          {timeRange}
        </Button>
      ))}
    </div>
  );
};

export default TimeRangeSelect;
