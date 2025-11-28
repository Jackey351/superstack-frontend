import React from 'react';
import TGIcon from '@/public/tg.svg';

const Waiting = () => {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-7 text-center">
      <TGIcon />
      <div className="w-[199px] text-xs text-slate-50">
        Please complete the connection step on Telegram to request code
      </div>
    </div>
  );
};

export default Waiting;
