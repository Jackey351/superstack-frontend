import React, { FC } from 'react';

const MobileListSubContentCard: FC<{
  label: string;
  value: string | React.ReactNode;
}> = ({ label, value }) => {
  return (
    <div className="bg-white-100-gradient border-white-100 flex h-7 flex-[0_0_fit-content] items-center gap-1 rounded-md border px-2">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-mono text-xs">{value}</div>
    </div>
  );
};

export default MobileListSubContentCard;
