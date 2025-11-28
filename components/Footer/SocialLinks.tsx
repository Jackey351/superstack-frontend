import React, { FC } from 'react';
// import DiscordIcon from '@/public/discord.svg';
import TwitterIcon from '@/public/twitter.svg';
// import TelegramIcon from '@/public/telegram.svg';
import SupportIcon from '@/public/support.svg';
import PrivacyIcon from '@/public/privacy.svg';
import TermsIcon from '@/public/terms.svg';
import DocsIcon from '@/public/docs.svg';
import ServerIcon from '@/public/server.svg';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import Tooltip from '@/components/Tooltip';
import { useTranslations } from 'next-intl';
import DiscordIcon from '@/public/discord.svg';
import TelegramIcon from '@/public/telegram.svg';

const SocialLinks: FC<{ className?: string; isMobileDrawer?: boolean }> = ({
  className,
  isMobileDrawer,
}) => {
  const t = useTranslations();

  return (
    <div
      className={cn(
        'flex items-center gap-2 text-slate-500 md:gap-4',
        className,
      )}
    >
      {!isMobileDrawer && (
        <Tooltip
          trigger={
            <button className="relative flex items-center gap-1.5 text-sm text-slate-500">
              <ServerIcon className="size-3!" />
              <span>JP</span>
            </button>
          }
        >
          🇯🇵 {t('Japan Server')}
        </Tooltip>
      )}

      {!isMobileDrawer && (
        <Separator orientation="vertical" className="bg-white-300 !h-4" />
      )}
      <Tooltip
        trigger={
          <Link href="/privacy" target="_blank">
            <PrivacyIcon className="size-4 cursor-pointer transition-colors duration-200 hover:text-slate-50 sm:size-3.5" />
          </Link>
        }
      >
        {t('Privacy Policy')}
      </Tooltip>
      <Tooltip
        trigger={
          <Link href="/tos" target="_blank">
            <TermsIcon className="size-4 cursor-pointer transition-colors duration-200 hover:text-slate-50" />
          </Link>
        }
      >
        {t('Terms of Service')}
      </Tooltip>
      {!isMobileDrawer && (
        <Tooltip
          trigger={
            <Link href="https://docs.superstack.xyz" target="_blank">
              <DocsIcon className="size-4 cursor-pointer transition-colors duration-200 hover:text-slate-50 sm:size-4.5" />
            </Link>
          }
        >
          {t('Docs')}
        </Tooltip>
      )}
      <Tooltip
        trigger={
          <Link href="https://t.me/superstack_xyz" target="_blank">
            <SupportIcon className="size-4 cursor-pointer transition-colors duration-200 hover:text-slate-50" />
          </Link>
        }
      >
        {t('Customer Support')}
      </Tooltip>

      <Tooltip
        trigger={
          <Link href="https://t.me/superstackxyz" target="_blank">
            <TelegramIcon className="size-4 cursor-pointer transition-colors duration-200 hover:text-slate-50 sm:size-3.5" />
          </Link>
        }
      >
        Telegram
      </Tooltip>

      <Tooltip
        trigger={
          <Link href="https://discord.gg/RGwyUvxAMP" target="_blank">
            <DiscordIcon className="size-4 cursor-pointer transition-colors duration-200 hover:text-slate-50 sm:-mr-0.5 sm:ml-1" />
          </Link>
        }
      >
        Discord
      </Tooltip>

      <Tooltip
        trigger={
          <Link href="https://x.com/superstackxyz" target="_blank">
            <TwitterIcon className="size-4 cursor-pointer transition-colors duration-200 hover:text-slate-50 sm:size-5" />
          </Link>
        }
      >
        X
      </Tooltip>
    </div>
  );
};

export default SocialLinks;
