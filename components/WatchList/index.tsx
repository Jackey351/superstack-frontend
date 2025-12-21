import React, { FC } from 'react';
import { useConnect } from 'superstack-wallet-sdk';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import KeyboardShortcutBadge from '@/components/KeyboardShortcutBadge';
import { useTrackerContext } from '@/context/tracker';
import { useActiveWallet } from '@/context/wallet';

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
        'group relative flex cursor-pointer items-center gap-3 text-sm text-slate-500 transition-colors duration-200 hover:text-slate-50',
        className,
      )}
      onClick={onClick}
    >
      <span>{t('Tracker')}</span>
      <KeyboardShortcutBadge
        shortcutKey="TRACKER"
        className="scale-135 text-[10px]"
      />
    </button>
  );
};

const Watchlist: FC<{
  triggerClassName?: string;
}> = ({ triggerClassName }) => {
  const { wallet } = useActiveWallet();
  const isWalletConnected = !!wallet?.solanaAddress;
  const { connect } = useConnect();
  const { setTrackerOpen } = useTrackerContext();

  const handleClick = () => {
    if (!isWalletConnected) {
      connect();
    } else {
      setTrackerOpen((prev) => !prev);
    }
  };

  return <Button className={triggerClassName} onClick={handleClick} />;
};

export default Watchlist;
