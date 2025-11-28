import { FC } from 'react';
import AccountIcon from '@/public/account_icon.png';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const WalletAvatar: FC<{ className?: string }> = ({ className }) => {
  return (
    <Image
      src={AccountIcon}
      alt="account"
      className={cn('size-4.5 shrink-0', className)}
    />
  );
};

export default WalletAvatar;
