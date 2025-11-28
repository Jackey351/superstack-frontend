import React, { FC } from 'react';
import { cn } from '@/lib/utils';
import PumpfunIcon from '@/public/dexes/pumpfun.png';
import RaydiumIcon from '@/public/dexes/raydium.webp';
import OrcaIcon from '@/public/dexes/orca.webp';
import MeteoraIcon from '@/public/dexes/meteora.webp';
import PancakeswapIcon from '@/public/dexes/pancakeswap.png';
import BelieveIcon from '@/public/dexes/believe.png';
import BoopIcon from '@/public/dexes/boop.png';
import BonkIcon from '@/public/dexes/bonk.jpg';
import Image from 'next/image';

const DexIcon: FC<{
  dex: string | undefined;
  className?: string;
  style?: React.CSSProperties;
}> = ({ dex, className, style }) => {
  let dexIcon = null;
  switch (dex?.toLowerCase()) {
    case 'pumpfun':
    case 'pumpswap':
      dexIcon = PumpfunIcon;
      break;
    case 'raydium':
      dexIcon = RaydiumIcon;
      break;
    case 'orca':
      dexIcon = OrcaIcon;
      break;
    case 'meteora':
      dexIcon = MeteoraIcon;
      break;
    case 'pancakeswap':
      dexIcon = PancakeswapIcon;
      break;
    case 'believe':
      dexIcon = BelieveIcon;
      break;
    case 'boop':
      dexIcon = BoopIcon;
      break;
    case 'bonk':
      dexIcon = BonkIcon;
      break;
    default:
      dexIcon = null;
  }
  return dexIcon ? (
    <Image
      src={dexIcon}
      alt={dex ?? ''}
      className={cn(className)}
      style={style}
    />
  ) : null;
};

export default DexIcon;
