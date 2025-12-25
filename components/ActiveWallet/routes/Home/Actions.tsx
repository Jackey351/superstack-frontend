import React from 'react';
import { Button } from '@/components/ui/button';
import SendIcon from '@/public/wallet/send.svg';
import BuyIcon from '@/public/wallet/attach_money.svg';
import SwapIcon from '@/public/wallet/swap.svg';
import DepositModal from '@/components/DepositModal';
import WithdrawToModal from '@/components/WithdrawToModal';
import { useTranslations } from 'next-intl';
import { useIsExported } from '@/context/exported';
import SwapModal from '@/components/SwapModal';
import { useActiveWallet } from '@/context/wallet';
import Tooltip from '@/components/Tooltip';
import { cn } from '@/lib/utils';

const Actions = () => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const [isExported] = useIsExported();

  const depositTrigger = (
    <Button
      variant="secondary"
      className={cn(
        'flex h-15 flex-1 flex-col items-center justify-center gap-1 rounded-lg',
        {
          'opacity-40': !wallet?.isHyperliquidMainEthereumAddress || isExported,
        },
      )}
      asChild={!isExported}
      disabled={!wallet?.isHyperliquidMainEthereumAddress || isExported}
    >
      <div className="flex flex-col items-center justify-center">
        <div className="h-5">
          <BuyIcon className="size-5.5" />
        </div>
        {t('Deposit')}
      </div>
    </Button>
  );
  const withdrawTrigger = (
    <Button
      variant="secondary"
      className={cn(
        'flex h-15 flex-1 flex-col items-center justify-center gap-1 rounded-lg',
        {
          'opacity-40': !wallet?.isHyperliquidMainEthereumAddress,
        },
      )}
      asChild
      disabled={!wallet?.isHyperliquidMainEthereumAddress}
    >
      <div className="flex flex-col items-center justify-center">
        <div className="h-5">
          <SendIcon className="size-5" />
        </div>
        {t('Withdraw')}
      </div>
    </Button>
  );
  const swapTrigger = (
    <Button
      variant="secondary"
      className={cn(
        'flex h-15 flex-1 flex-col items-center justify-center gap-1 rounded-lg',
        {
          'opacity-40': wallet?.isHyperliquidVaultEthereumAddress || isExported,
        },
      )}
      asChild={!isExported}
      disabled={wallet?.isHyperliquidVaultEthereumAddress || isExported}
    >
      <div className="flex flex-col items-center justify-center">
        <div className="h-5">
          <SwapIcon className="size-5.5" />
        </div>
        {t('Transfer')}
      </div>
    </Button>
  );
  const unavailableMessage = t('Unavailable for vault/sub accounts');

  return (
    <>
      <div className="flex gap-2 px-3 pb-4">
        {!wallet?.isHyperliquidMainEthereumAddress ? (
          <Tooltip trigger={depositTrigger}>{unavailableMessage}</Tooltip>
        ) : (
          <DepositModal trigger={depositTrigger} />
        )}
        {!wallet?.isHyperliquidMainEthereumAddress ? (
          <Tooltip trigger={withdrawTrigger}>{unavailableMessage}</Tooltip>
        ) : (
          <WithdrawToModal trigger={withdrawTrigger} isExported={isExported} />
        )}
        {wallet?.isHyperliquidVaultEthereumAddress ? (
          <Tooltip trigger={swapTrigger}>{unavailableMessage}</Tooltip>
        ) : (
          <SwapModal trigger={swapTrigger} />
        )}
      </div>
      {isExported && (
        <div className="mx-3 mb-4 flex h-7 w-fit items-center rounded-lg border border-white/4 bg-white/4 px-2.5 py-1 text-xs text-white backdrop-blur-[25px]">
          <p>{t('restricted_from_export')}</p>
        </div>
      )}
    </>
  );
};

export default Actions;
