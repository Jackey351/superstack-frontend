import { FC } from 'react';
import { Address, blo } from 'blo';
// import AccountIcon from '@/public/account_icon.png';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useActiveWallet } from '@/context/wallet';

const WalletAvatar: FC<{ className?: string; address?: string }> = ({
  className,
  address,
}) => {
  const { wallet } = useActiveWallet();
  const avatarAddress = address ?? wallet?.ethereumAddress;

  return (
    <Image
      src={blo(avatarAddress as Address)}
      alt="account"
      width={30}
      height={30}
      className={cn('size-4.5 shrink-0 rounded-full', className)}
    />
  );
};

export default WalletAvatar;
