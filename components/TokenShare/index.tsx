'use client';
import React, { FC, useState } from 'react';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import TokenShareContent from './Content';

const TokenShare: FC<{
  trigger: React.ReactNode;
  type: 'coin' | 'perp';
}> = ({ trigger, type }) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <TokenShareContent type={type} open={open} key={`${type}-${open}`} />
    </Dialog>
  );
};

export default TokenShare;
