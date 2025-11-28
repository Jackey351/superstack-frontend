'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CircleCheck, XCircle } from 'lucide-react';

interface StatusIndicatorUIProps {
  statusText: string;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  showStepCounter?: boolean;
  currentStep?: number;
  totalSteps?: number;
  className?: string;
}

const StatusIndicatorUI: React.FC<StatusIndicatorUIProps> = ({
  statusText,
  showStepCounter,
  currentStep,
  totalSteps,
  isLoading,
  isError,
  isSuccess,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white-300 border-white-200 fixed top-6 left-1/2 z-[60] -translate-x-1/2 transform border',
        'flex items-center gap-2 rounded-lg px-3 py-2',
        'text-sm font-medium text-slate-50 shadow-lg backdrop-blur-[50px]',
        'animate-in fade-in-0 slide-in-from-top-2 duration-300',
        className,
      )}
    >
      {isLoading && <Loader2 className="size-4 animate-spin" />}
      {isError && <XCircle className="h-4 w-4 text-red-500" />}
      {isSuccess && <CircleCheck className="h-4 w-4 text-green-500" />}
      <span
        className="text-[13px] leading-normal font-bold whitespace-nowrap text-[#f9fafa]"
        style={{
          fontFamily:
            'ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica Neue,Arial,Noto Sans,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji',
        }}
      >
        {statusText}
        {showStepCounter && (
          <span className="ml-1">
            ({currentStep}/{totalSteps})
          </span>
        )}
      </span>
    </div>
  );
};

export default StatusIndicatorUI;
