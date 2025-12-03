import React, { FC } from 'react';
import WatchlistModal from './WatchlistModal';
import { useActiveWallet, useConnect } from 'superstack-wallet-sdk';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import KeyboardShortcutBadge from '@/components/KeyboardShortcutBadge';

const Button = ({
  onClick,
  className,
}: {
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}) => {
  const t = useTranslations();

  return (
    <button
      className={cn(
        'group relative flex cursor-pointer items-center gap-1 text-sm text-slate-500 transition-colors duration-200 hover:text-slate-50',
        className,
      )}
      onClick={onClick}
    >
      <span>{t('Tracker')}</span>
      <KeyboardShortcutBadge shortcutKey="TRACKER" className="text-[10px]" />
    </button>
  );
};

const Watchlist: FC<{
  triggerClassName?: string;
  onTriggerClick?: () => void;
}> = ({ triggerClassName, onTriggerClick }) => {
  const { wallet } = useActiveWallet();
  const isWalletConnected = !!wallet?.solanaAddress;
  const { connect } = useConnect();

  return (
    <>
      {!isWalletConnected ? (
        <Button onClick={() => connect()} />
      ) : (
        <WatchlistModal
          trigger={
            <Button className={triggerClassName} onClick={onTriggerClick} />
          }
        />
      )}
    </>
  );
};

export default Watchlist;
