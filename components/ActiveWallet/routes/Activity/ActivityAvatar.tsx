import React, { FC } from 'react';

const ActivityAvatar: FC<{
  in: {
    tokenMint: string;
    imageUrl: string | null;
    isSend?: boolean;
    isReceive?: boolean;
  };
  out?: {
    tokenMint: string;
    imageUrl: string | null;
  };
}> = () => {
  return (
    <div className="flex size-9 flex-[0_0_36px] items-center justify-center"></div>
  );
};

export default ActivityAvatar;
