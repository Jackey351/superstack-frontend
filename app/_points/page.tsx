'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { downloadImage } from '@/lib/downloadImage';
import { toPng } from 'html-to-image';
import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import Superstack from '@/public/superstack.svg';
import { formatDate } from '../portfolio/components/Performance/utils';
import { useReferral } from '@/hooks/use-referral';
import AmountInput, {
  MAX_AMOUNT,
} from '@/components/ActiveWallet/routes/Send/AmountInput';
import {
  TradeCalculatorFormFieldValues,
  DEFAULT_TRADE_SCHEMA,
  DEFAULT_TRADE_VALUES,
} from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

export default function Points() {
  const t = useTranslations();
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const { pointsSummary } = useReferral();
  const form = useForm<TradeCalculatorFormFieldValues>({
    resolver: zodResolver(DEFAULT_TRADE_SCHEMA),
    defaultValues: DEFAULT_TRADE_VALUES,
  });

  function gradientToSvgDataUrl(): string {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="329" height="389.202">
        <defs>
          <radialGradient id="grad" cx="50%" cy="0%" r="80%" fx="50%" fy="0%">
            <stop offset="0%" stop-color="rgba(50, 100, 255, 0.14)"/>
            <stop offset="100%" stop-color="rgba(0, 10, 40, 0.20)"/>
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#grad)" />
        <rect width="100%" height="100%" fill="#02050D" style="mix-blend-mode:difference" />
      </svg>
    `;
    const uri = 'data:image/svg+xml;base64,' + btoa(svg);
    return uri;
  }

  const getImage = useCallback(async () => {
    if (!containerRef.current) {
      return;
    }

    async function convertContainerBgToImg(container: HTMLElement) {
      const dataUrl = gradientToSvgDataUrl();
      container.style.backgroundImage = `url("${dataUrl}")`;
      container.style.backgroundBlendMode = `normal`;
    }

    await convertContainerBgToImg(containerRef.current);
    const { width, height } = containerRef.current.getBoundingClientRect();
    const options = {
      cacheBust: true,
      skipFonts: true,
      pixelRatio: 2,
      quality: 1,
      width,
      height,
      useCORS: false,
      allowTaint: true,
      includeQueryParams: true,
    };
    return toPng(containerRef.current, options).catch((err) => {
      toast.error(err?.message ?? t('Failed to generate image'));
      return null;
    });
  }, [t]);

  const handleSave = useCallback(async () => {
    try {
      setSaving(true);
      await downloadImage({
        fetchUrl: getImage,
        fileName: 'my-points.png',
        mimeType: 'image/png',
        shareTitle: t('Download Image'),
      });
      toast.success(t('Image_Download_Success'));
    } catch (error) {
      toast.error(t('Failed to download image'));
      console.error(error);
    } finally {
      setSaving(false);
    }
  }, [getImage, t]);

  useEffect(() => {
    if (pointsSummary?.summary?.total_points) {
      form.setValue(
        'core.pay.amountInNative',
        Math.min(
          MAX_AMOUNT,
          Number(pointsSummary?.summary?.total_points ?? '0'),
        ).toLocaleString(undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }),
      );
    }
  }, [form, pointsSummary]);

  useEffect(() => {
    let frame: number;
    const timeout = setTimeout(() => {
      frame = requestAnimationFrame(() => setIsLoaded(true));
    }, 30);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="flex min-h-[calc(92vh-100px)] flex-col items-center justify-center px-4 pt-4 sm:pt-6">
      <div className="bg-[linear-gradient(90deg,rgba(214,223,245,0.5)_0%,rgba(214,223,245,0.3)_100%)] bg-clip-text text-[28px] font-medium text-transparent">
        {t('My Points')}
      </div>

      <div
        className={cn(
          'flex min-h-[240px] items-center justify-center rounded-lg bg-[linear-gradient(90deg,rgba(214,223,245,0.5)_0%,rgba(214,223,245,0.3)_100%)] bg-clip-text px-4 py-8 text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.1)] sm:min-h-[320px] sm:px-6 sm:py-12 sm:text-[345px] sm:leading-[255px]',
          isLoaded ? 'opacity-100' : 'opacity-0',
        )}
      >
        <AmountInput
          form={form}
          handleChangeAmount={() => {}}
          handleClickMax={() => {}}
          currentEditting={'native'}
          handleSwitchEditting={() => {}}
          tokenSymbol={''}
          tokenDecimals={0}
          showSencondLine={false}
          fontSizeCoefficient={isMobile ? 5.5 : 7.5}
          useMotion={false}
          handleKeyDown={(e) => e.preventDefault()}
        />
      </div>
      <div className="flex gap-3">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="h-9 w-40 rounded-lg"
        >
          {saving && <Loader2 className="size-4 animate-spin" />}
          <span className="text-sm font-medium">{t('Save Image')}</span>
        </Button>
        <a
          href="https://docs.superstack.xyz/getting-started/points"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button
            variant="secondary"
            className="h-9 w-40 rounded-lg text-sm font-medium text-slate-50"
          >
            {t('Learn More')}
          </Button>
        </a>
      </div>
      <div className="absolute top-99999 right-99999">
        <div
          className="flex h-[389.202px] min-w-[369px] flex-col items-center justify-center px-5.25 pt-11.25 pb-3"
          style={{
            backgroundImage:
              'radial-gradient(80% 100% at 50% 0%, rgba(50, 100, 255, 0.14) 0%, rgba(0, 10, 40, 0.20) 100%)',
          }}
          ref={containerRef}
        >
          <div className="w-full bg-[linear-gradient(90deg,rgba(214,223,245,0.5)_0%,rgba(214,223,245,0.3)_100%)] bg-clip-text text-center text-lg font-medium text-transparent">
            {t('My Points')}
          </div>
          <div
            className={cn(
              'w-full rounded-lg bg-[linear-gradient(90deg,rgba(214,223,245,0.5)_0%,rgba(214,223,245,0.3)_100%)] bg-clip-text pt-16.5 pb-24.75 text-center font-medium text-transparent',
              form.watch('core.pay.amountInNative').length > 7 && 'pr-8',
              form.watch('core.pay.amountInNative').length > 5 && 'pr-4',
            )}
          >
            <AmountInput
              form={form}
              handleChangeAmount={() => {}}
              handleClickMax={() => {}}
              currentEditting={'native'}
              handleSwitchEditting={() => {}}
              tokenSymbol={''}
              tokenDecimals={0}
              showSencondLine={false}
              fontSizeCoefficient={2.5}
              useMotion={false}
              handleKeyDown={(e) => e.preventDefault()}
            />
          </div>
          <div className="flex w-full items-center justify-between">
            <Superstack className="h-[11.2px] w-auto lg:ml-1" />
            <span className="text-base text-slate-500">
              {formatDate(Date.now())}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
