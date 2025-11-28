import React, { FC } from 'react';
import SharePnLTitleBg from '@/public/share-pnl-title-bg.svg';
import PerpsIcon from '../PerpsIcon';
import { cn } from '@/lib/utils';
import { usePNLShareContext } from './context';
import { useTranslations } from 'next-intl';
import TokenAvatar from '../TokenAvatar';

const Title: FC = () => {
  const { data } = usePNLShareContext();
  const t = useTranslations();

  switch (data.type) {
    case 'spot': {
      return (
        <div className="flex items-center gap-2">
          <TokenAvatar
            useProxy
            tokenMint={data.tokenMint ?? ''}
            src={data.imageUrl}
            alt={data.symbol}
            chain={data.chain}
            className="h-6 w-6 rounded-full bg-gray-600"
          />
          <span className="text-base md:text-2xl">{data.symbol}</span>
        </div>
      );
    }
    case 'perp': {
      return (
        <div className="flex items-center gap-2">
          <PerpsIcon coin={data.symbol} className="size-4 md:size-5" useProxy />
          <span className="text-base md:text-2xl">{data.symbol}</span>
          <div
            className={cn(
              'flex items-center gap-1 rounded-md px-2 py-0.5 text-xs backdrop-blur-[50px] md:py-1 md:text-sm',
              {
                'bg-green-100/10': data.entrySide === 'long',
                'bg-red-100/10': data.entrySide === 'short',
                'text-green-100': data.entrySide === 'long',
                'text-red-100': data.entrySide === 'short',
              },
            )}
          >
            {typeof data.leverage === 'number' && <span>{data.leverage}x</span>}
            <span>{data.entrySide === 'long' ? t('Long') : t('Short')}</span>
          </div>
        </div>
      );
    }
    case 'spotAccount':
    case 'perpsAccount': {
      return (
        <div className="relative flex w-fit items-center justify-center gap-2">
          <SharePnLTitleBg
            className="absolute inset-0 z-1 h-6 w-full md:h-9"
            preserveAspectRatio="none"
          />
          <span
            className={cn(
              'flex w-full items-center justify-center px-3',
              'text-[10px] whitespace-nowrap md:text-base md:text-sm',
              'h-6 md:h-9',
            )}
          >
            {data.type === 'perpsAccount' &&
              (data.currentTimeRange === 'All'
                ? t('all_perps_pnl')
                : `${t('Perps')} ${data.currentTimeRange} ${t('PnL')}`)}
            {data.type === 'spotAccount' &&
              (data.currentTimeRange === 'All'
                ? t('all_spot_pnl')
                : `${t('Spot')} ${data.currentTimeRange} ${t('PnL')}`)}
          </span>
        </div>
      );
    }
    default: {
      return null;
    }
  }
};

export default Title;
