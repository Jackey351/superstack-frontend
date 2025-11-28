import React, { FC } from 'react';
import HypeSvg from '@/public/hype.svg';

const HypeIcon: FC<{
  className?: string;
}> = ({ className }) => {
  return <HypeSvg className={className} />;
};

export default HypeIcon;
