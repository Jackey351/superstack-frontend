import React from 'react';
import DoneIcon from '@/public/done.svg';

interface DoneProps {
  handleDone: () => void;
}

const Done: React.FC<DoneProps> = ({ handleDone }) => {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 text-center">
      <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
        <DoneIcon />
        <div className="w-[199px] text-sm text-slate-50">
          Request submitted!
        </div>
        <div className="w-[199px] text-xs text-slate-500">
          We’ll contact you if a code is available
        </div>
      </div>
      <button
        className="bg-brand-primary w-full cursor-pointer rounded-[100px] p-3 font-medium"
        onClick={handleDone}
      >
        Done
      </button>
    </div>
  );
};

export default Done;
