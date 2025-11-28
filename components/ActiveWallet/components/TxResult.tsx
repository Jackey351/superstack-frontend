import React, { FC } from 'react';
import LoadingIcon from '@/public/wallet/loading.svg';
import SuccessIcon from '@/public/wallet/check_circle.svg';
import ErrorIcon from '@/public/wallet/cancel.svg';
import OpenInNewIcon from '@/public/open_in_new.svg';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

const TxResult: FC<{
  type: 'send' | 'swap' | 'deposit';
  isLoading: boolean;
  title?: string;
  message?: string;
  error?: string;
  loadingButtonText?: string;
  txId?: string;
  chain: string;
  icon?: React.JSX.Element;
  button?: React.JSX.Element;
  onClose: () => void;
  onTryAgain: () => void;
}> = ({
  type,
  isLoading,
  title: customTitle,
  message,
  error,
  loadingButtonText,
  txId,
  chain,
  icon: customIcon,
  button: customButton,
  onClose,
  onTryAgain,
}) => {
  const t = useTranslations();
  const icon = isLoading ? (
    <LoadingIcon className="size-[90px] animate-spin" />
  ) : error ? (
    <ErrorIcon className="size-[90px]" />
  ) : (
    <SuccessIcon className="size-[90px]" />
  );

  let title = '';
  switch (type) {
    case 'send': {
      title = isLoading
        ? t('Sending_with_dots')
        : error
          ? t('Send Failed')
          : t('Sent');
      break;
    }
    case 'deposit': {
      title = isLoading
        ? t('Depositing_with_dots')
        : error
          ? t('Deposit Failed')
          : t('Deposited');
      break;
    }
    case 'swap': {
      title = isLoading
        ? t('Swapping_with_dots')
        : error
          ? t('Swap Failed')
          : t('Swapped');
      break;
    }
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <div className="flex h-[200px] flex-col items-center justify-center gap-2">
        {customIcon || icon}
        <h3 className="h-7 text-lg">{customTitle ?? title}</h3>
        <p className="h-5 text-center text-sm text-slate-500">
          {error || message}
        </p>
        {txId && chain === 'solana' && (
          <Button
            asChild
            variant="secondary"
            className="rounded-full text-xs"
            size="sm"
          >
            <Link
              href={`https://solscan.io/tx/${txId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{t('View on Explorer')}</span>
              <OpenInNewIcon className="size-4" />
            </Link>
          </Button>
        )}
      </div>
      <div className="mt-4 flex w-full gap-2">
        {error && (
          <Button
            variant="secondary"
            onClick={onClose}
            className="flex-1 rounded-full"
          >
            {t('Go Back')}
          </Button>
        )}
        {customButton || (
          <Button
            disabled={isLoading}
            onClick={isLoading ? undefined : error ? onTryAgain : onClose}
            className="flex-1 rounded-full"
          >
            {isLoading
              ? loadingButtonText || t('Processing_with_dots')
              : error
                ? t('Try Again')
                : t('Done')}
          </Button>
        )}
      </div>
    </div>
  );
};

export default TxResult;
