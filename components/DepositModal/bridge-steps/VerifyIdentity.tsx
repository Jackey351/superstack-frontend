import React, { FC } from 'react';
import LoadingIcon from '@/public/wallet/loading.svg';
import SuccessIcon from '@/public/wallet/check_circle.svg';
import ErrorIcon from '@/public/wallet/cancel.svg';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

const VerifyIdentity: FC<{
  isLoading: boolean;
  title?: string;
  message?: string;
  isError: boolean;
  showButton?: boolean;
  buttonText?: string;
  onClose: () => void;
  onTryAgain: () => void;
}> = ({
  isLoading,
  title,
  message,
  isError,
  showButton = true,
  buttonText,
  onClose,
  onTryAgain,
}) => {
  const t = useTranslations();
  const icon = isLoading ? (
    <LoadingIcon className="size-[90px] animate-spin" />
  ) : isError ? (
    <ErrorIcon className="size-[90px]" />
  ) : (
    <SuccessIcon className="size-[90px]" />
  );

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <div className="flex h-[200px] flex-col items-center justify-center gap-2">
        {icon}
        <h3 className="h-7 text-lg">{title}</h3>
        <p className="h-5 text-center text-sm text-slate-500">{message}</p>
      </div>
      <div className="mt-4 flex w-full gap-2 px-4.5 pb-4.5">
        {/* {isError && (
          <Button
            variant="secondary"
            onClick={onClose}
            className="h-11 flex-1 rounded-md"
          >
            {t('Go Back')}
          </Button>
        )} */}
        {showButton && (
          <Button
            disabled={isLoading}
            onClick={isLoading ? undefined : isError ? onTryAgain : onClose}
            className="h-11 flex-1 rounded-md"
          >
            {buttonText ||
              (isLoading ? null : isError ? t('Try Again') : t('Done'))}
          </Button>
        )}
      </div>
    </div>
  );
};

export default VerifyIdentity;
