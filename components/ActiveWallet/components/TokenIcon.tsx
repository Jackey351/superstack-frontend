import TokenAvatar from '@/components/TokenAvatar';
import {
  HYPE_MINT,
  IS_SIT_ENV,
  SOLANA_USDC_MINT,
  USDT_MINT,
} from '@/constants';
import HypeIcon from '@/public/hyperliquid.webp';
import Image from 'next/image';
import { FC, ReactNode } from 'react';
import { AccountTokenChain } from '../context/useAccountTokenList';

interface TokenIconProps {
  chain: AccountTokenChain | string;
  address: string;
  name: string;
  imageUrl?: string;
  image?: ReactNode;
}

const TokenIcon: FC<{
  token: TokenIconProps | null;
  size?: number;
  hideSubAvatar?: boolean;
  subAvatarClassName?: string;
}> = ({
  token,
  size = 32,
  hideSubAvatar = !IS_SIT_ENV,
  subAvatarClassName,
}) => {
  const chainImageSize = Math.max(10, Math.round(size * 0.45));

  let chainImage: ReactNode | null = null;
  if (
    (token?.chain === AccountTokenChain.HYPERCORE ||
      token?.chain === AccountTokenChain.HYPEREVM) &&
    token.address !== HYPE_MINT &&
    IS_SIT_ENV
  ) {
    chainImage = (
      <Image
        src={HypeIcon}
        unoptimized
        alt="hyperliquid"
        className="absolute -right-0.5 -bottom-0.5 rounded-full"
        width={chainImageSize}
        height={chainImageSize}
        style={{
          width: chainImageSize,
          height: chainImageSize,
        }}
      />
    );
  }

  return (
    <div className="relative flex items-center justify-center gap-2">
      {token?.imageUrl ||
      token?.address === SOLANA_USDC_MINT ||
      token?.address === USDT_MINT ? (
        <TokenAvatar
          src={token.imageUrl}
          alt={token.name}
          hideSubAvatar={hideSubAvatar}
          tokenMint={token.address ?? ''}
          chain={token.chain}
          imageWrapperStyle={{
            width: size,
            height: size,
            flex: `0 0 ${size}px`,
          }}
          subAvatarClassName={subAvatarClassName}
        />
      ) : (
        (token?.image ?? (
          <div
            className="rounded-full bg-slate-100"
            style={{
              width: size,
              height: size,
              flex: `0 0 ${size}px`,
            }}
          />
        ))
      )}
      {chainImage}
    </div>
  );
};

export default TokenIcon;
