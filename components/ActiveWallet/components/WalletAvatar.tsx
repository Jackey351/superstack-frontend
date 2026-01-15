import { FC } from 'react';
import { Address, blo } from 'blo';
// import AccountIcon from '@/public/account_icon.png';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useActiveWallet } from '@/context/wallet';

const WalletAvatar: FC<{ className?: string }> = ({ className }) => {
  const { wallet } = useActiveWallet();

  return (
    <Image
      src={blo(wallet?.ethereumAddress as Address)}
      alt="account"
      width={30}
      height={30}
      className={cn('size-4.5 shrink-0 rounded-full', className)}
    />
  );
};

export default WalletAvatar;
