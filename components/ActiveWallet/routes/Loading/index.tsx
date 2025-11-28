import React from 'react';
import { cn } from '@/lib/utils';
import LoadingIcon from '@/public/wallet/loading.svg';

const Loading = ({ className }: { className?: string }) => {
  return (
    <div
      className={cn(
        `flex h-[289.98px] max-h-[88vh] flex-col items-center justify-center gap-2`,
        className,
      )}
    >
      <div>
        {/* <Loader2 className="text-blue size-12 animate-spin" /> */}
        <LoadingIcon className="size-[90px] animate-spin" />
      </div>
      {/* {KYCLinks?.kyc_status && KYCLinks.kyc_status !== 'approved' && (
        <div className="text-xl">
          {t(
            KYCLinks.kyc_status
              .replace(/_/g, ' ')
              .replace(/([a-z])([A-Z])/g, '$1 $2')
              .trim()
              .replace(/\s+/g, ' ')
              .split(' ')
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(' '),
          )}
        </div>
      )} */}
    </div>
  );
};

export default Loading;
