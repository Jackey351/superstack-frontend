import React, { FC } from 'react';
import PlanktonIcon from '@/public/plankton.svg';
import FishIcon from '@/public/fish.svg';
import ShrimpIcon from '@/public/shrimp.svg';
import DolphinsIcon from '@/public/dolphins.svg';
import WhaleIcon from '@/public/whale.svg';
import { MakerType } from '@/api/tradeTable';

const MakerTypeIcon: FC<{ type: MakerType; className?: string }> = ({
  type,
  className,
}) => {
  return (
    <>
      {type === MakerType.Plankton && <PlanktonIcon className={className} />}
      {type === MakerType.Fish && <FishIcon className={className} />}
      {type === MakerType.Shrimp && <ShrimpIcon className={className} />}
      {type === MakerType.Dolphin && <DolphinsIcon className={className} />}
      {type === MakerType.Whale && <WhaleIcon className={className} />}
    </>
  );
};

export default MakerTypeIcon;
