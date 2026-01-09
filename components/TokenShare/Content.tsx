'use client';
import React, { FC, useRef, useState } from 'react';
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useSpotMetaData } from '@/components/TradingPage/store/spot';
import { usePerpsTokenInfo } from '@/components/TradingPage/store/perps/usePerpsTokenInfo';
import { useTradeType } from '@/components/TradingPage/store/tradeType';
import { TradeType } from '@/components/TradingPage/store/tradeType';
import MarketInfo from './MarketInfo';
import Avatar from './Avatar';
import CopyButton from './CopyButton';
import SaveButton from './SaveButton';
import { useTranslations } from 'next-intl';

const TokenShareContent: FC<{
  type: 'coin' | 'perp';
  open: boolean;
}> = ({ open }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dominantColor, setDominantColor] = useState<string>('');
  const { tradeType } = useTradeType();
  const { spotMetaData } = useSpotMetaData();
  const { universe } = usePerpsTokenInfo();
  const imgRef = useRef<HTMLImageElement>(null);
  const t = useTranslations();
  const name =
    tradeType === TradeType.PERPS
      ? universe?.displaySymbol
      : spotMetaData?.name;
  const symbol =
    tradeType === TradeType.PERPS
      ? universe?.displaySymbol
      : spotMetaData?.symbol;

  return (
    <DialogContent
      className={cn(
        'bg-white-100 border-white-100 flex w-[360px]! flex-col items-center justify-center gap-2 border px-0 pt-1 pb-0 backdrop-blur-[50px] [&>button]:top-5!',
      )}
      style={{
        backgroundImage: dominantColor,
      }}
    >
      <DialogHeader className="border-white-200 flex h-[48px] w-full justify-center border-b">
        <DialogTitle className="relative flex w-full items-center justify-center">
          <span className="mx-auto text-base font-normal">
            {t('Share Market')}
          </span>
        </DialogTitle>
      </DialogHeader>
      <div
        ref={containerRef}
        className="flex w-full flex-col items-center justify-center px-3 py-1"
        style={{
          width: '360px',
          // backgroundImage: dominantColor,
        }}
      >
        <div
          className={cn(
            'flex w-full flex-col items-center justify-center gap-2 rounded-lg',
          )}
        >
          <Avatar
            tradeType={tradeType}
            open={open}
            setDominantColor={setDominantColor}
            imgRef={imgRef}
            symbol={symbol ?? ''}
          />
          <div className="flex w-full flex-col items-center px-4 text-center">
            <div className="flex items-center gap-2">
              <span className="flex-shrink-0 text-slate-50">{symbol}</span>
              {tradeType === TradeType.PERPS && (
                <span className="text-[#FFBF00]">{universe?.maxLeverage}x</span>
              )}
            </div>
            <span className="w-full text-sm leading-tight break-words text-slate-500">
              {name}
            </span>
          </div>
          <MarketInfo tradeType={tradeType} />
        </div>
      </div>
      <DialogFooter className="border-white-200 flex w-full flex-row items-center justify-between gap-2 border-t p-3">
        <CopyButton
          imgRef={imgRef}
          containerRef={containerRef}
          dominantColor={dominantColor}
        />
        <SaveButton
          imgRef={imgRef}
          containerRef={containerRef}
          symbol={symbol ?? ''}
        />
      </DialogFooter>
    </DialogContent>
  );
};

export default TokenShareContent;
