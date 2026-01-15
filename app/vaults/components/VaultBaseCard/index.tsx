/* eslint-disable @next/next/no-img-element */
import React, { FC, useCallback, useState } from 'react';
import { VaultActionsType } from '../VaultActions/context/types';
import { Button } from '@/components/ui/button';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import DisplayNumber from '@/components/DisplayNumber';
import Link from 'next/link';
import VaultActionsModal from '../VaultActions';
import { useActiveWallet } from '@/context/wallet';
import { useCrossMargin } from '@/context/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';
import Tooltip from '@/components/Tooltip';
import { useTranslations } from 'next-intl';

const VaultBaseCard: FC<{
  imageUrl?: string;
  className?: string;
  name: string;
  href?: string;
  cardClickAction?: {
    type: VaultActionsType;
  };
  description?: string;
  actions: Array<{
    type: VaultActionsType;
    initialVaultAddress?: string;
    initialValidatorAddress?: string;
    arrow: 'up' | 'down';
    visible: boolean;
  }>;
  stats: Array<{
    label: string;
    value: string | number;
    prefix?: string;
    suffix?: string;
    noAbbreviationBelow?: number;
    decimalsCount?: 'all' | number;
    colored?: boolean;
    showSign?: boolean;
    className?: string;
  }>;
}> = ({
  imageUrl,
  name,
  description,
  actions,
  stats,
  className,
  href,
  cardClickAction,
}) => {
  const t = useTranslations();
  const { wallet, connect } = useActiveWallet();
  const { accountMode } = useCrossMargin();
  const [vaultActionsModalOpen, setVaultActionsModalOpen] =
    useState<VaultActionsType | null>(null);

  const handleCardClick = useCallback(() => {
    if (cardClickAction) {
      if (!wallet?.solanaAddress) {
        connect();
        return;
      }
      setVaultActionsModalOpen(cardClickAction.type);
    }
  }, [cardClickAction, connect, wallet?.solanaAddress]);

  const title = (
    <div className="flex justify-between gap-4 overflow-hidden">
      <div className="flex flex-col gap-1.5 overflow-hidden">
        <div className="flex items-center gap-1">
          {imageUrl && <img src={imageUrl} alt="" className="size-4" />}
          <span className="truncate text-base text-slate-50">{name}</span>
        </div>
        <div className="w-full truncate text-xs text-slate-500">
          {description}
        </div>
      </div>
      {actions.filter((action) => action.visible).length > 0 && (
        <div className="flex gap-2">
          {actions
            .filter((action) => action.visible)
            .map((action) => {
              const trigger = (
                <Button
                  key={action.type}
                  variant={action.arrow === 'up' ? 'secondary' : 'blue'}
                  className={cn(
                    'size-7 px-0 py-0',
                    action.arrow === 'up' ? 'text-slate-500' : '',
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    if (!wallet?.solanaAddress) {
                      connect();
                      return;
                    }
                    setVaultActionsModalOpen(action.type);
                  }}
                >
                  {action.arrow === 'up' ? (
                    <ArrowUp className="size-4" />
                  ) : (
                    <ArrowDown className="size-4" />
                  )}
                </Button>
              );
              if (
                accountMode === AccountMode.Unified &&
                [
                  VaultActionsType.Deposit,
                  VaultActionsType.HyperbeatDeposit,
                  VaultActionsType.Stake,
                ].includes(action.type)
              ) {
                return (
                  <Tooltip key={action.type} trigger={trigger} side="bottom">
                    {t('order_type_unavailable_in_unified_mode')}
                  </Tooltip>
                );
              }
              return trigger;
            })}
        </div>
      )}
    </div>
  );
  const content = (
    <div
      className={cn('grid items-stretch gap-y-5', {
        'grid-cols-3': stats.length >= 3,
        'grid-cols-2': stats.length === 2,
        'grid-cols-1': stats.length === 1,
      })}
    >
      {stats.map((stat) => (
        <div className="flex flex-2 flex-col gap-1.5" key={stat.label}>
          <div className="text-xs text-slate-500">{stat.label}</div>
          <DisplayNumber
            amount={stat.value}
            decimalsCount={stat.decimalsCount}
            className={cn('text-sm', stat.className)}
            colored={stat.colored}
            showSign={stat.showSign}
            prefix={stat.prefix}
            suffix={stat.suffix}
            noAbbreviationBelow={stat.noAbbreviationBelow}
          />
        </div>
      ))}
    </div>
  );

  const card = href ? (
    <Link
      href={href}
      className={cn(
        'flex h-full cursor-pointer flex-col justify-between gap-5 p-5',
        'border-white-100 bg-card-gradient rounded-xl border',
        'transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.005]',
        className,
      )}
    >
      {title}
      {content}
    </Link>
  ) : (
    <div
      className={cn(
        'flex h-full cursor-pointer flex-col justify-between gap-5 p-5',
        'border-white-100 bg-card-gradient rounded-xl border',
        'transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.005]',
        className,
      )}
      onClick={handleCardClick}
    >
      {title}
      {content}
    </div>
  );

  return (
    <>
      {card}
      {actions
        .filter((action) => action.visible)
        .map((action) => (
          <VaultActionsModal
            key={action.type}
            open={vaultActionsModalOpen === action.type}
            onOpenChange={(open) =>
              setVaultActionsModalOpen(open ? action.type : null)
            }
            initialVaultAddress={action.initialVaultAddress}
            initialValidatorAddress={action.initialValidatorAddress}
            type={action.type}
          />
        ))}
    </>
  );
};

export default VaultBaseCard;
