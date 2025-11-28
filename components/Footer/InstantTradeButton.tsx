import React from 'react';
import BoltIcon from '@/public/bolt.svg';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { useMisc } from '@/hooks/use-misc';
import { Separator } from '../ui/separator';
import { useIsExported } from '@/context/exported';
import { toast } from 'sonner';

const InstantTradeButton = () => {
  const pathname = usePathname();
  const t = useTranslations();
  const { instantTradeOpen, setInstantTradeOpen } = useMisc();
  const [isExported] = useIsExported();

  const specificTokenPath = !!process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL
    ? `/${process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL}`
    : '/aLongPathThatWillNeverBeUsedaLongPathThatWillNeverBeUsedaLongPathThatWillNeverBeUsed';

  if (
    !pathname.includes('/perps/') &&
    !pathname.includes('/spot/') &&
    !pathname.includes('/hypercore/') &&
    !pathname.includes('/hyperevm/') &&
    !pathname.includes(specificTokenPath)
  ) {
    return null;
  }

  return (
    <>
      <Separator orientation="vertical" className="bg-dark-700 !h-4" />
      <button
        className={cn(
          'flex cursor-pointer items-center gap-1',
          'text-sm transition-colors duration-200',
          'focus:ring-0 focus:outline-none',
          instantTradeOpen ? 'text-[#66BEFF]' : 'text-brand-primary',
        )}
        onClick={() => {
          if (isExported) {
            toast.warning(t('restricted_from_export'));
            return;
          }
          setInstantTradeOpen((prev) => !prev);
        }}
      >
        <BoltIcon className="size-3.5" />
        <span
          className={cn(
            instantTradeOpen && 'drop-shadow-[0_0_6px_rgba(128,201,255)]',
          )}
        >
          {t('Instant Trade')}
        </span>
      </button>
    </>
  );
};

export default InstantTradeButton;
