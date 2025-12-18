import React, { FC } from 'react';
import { AccountSelectorProvider } from './context';
import Content from './Content';

const AccountSelector: FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
}> = ({ open, onOpenChange, trigger }) => {
  return (
    <AccountSelectorProvider open={open} setOpen={onOpenChange}>
      <Content trigger={trigger} />
    </AccountSelectorProvider>
  );
};

export default AccountSelector;
