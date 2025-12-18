import React, { FC } from 'react';
import { AccountSelectorProvider } from './context';
import Content from './Content';

const AccountSelector: FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showWalletTrigger: boolean;
  showAddress: boolean;
  showCheck: boolean;
  onClickWalletTrigger?: () => void;
}> = ({ open, onOpenChange }) => {
  return (
    <AccountSelectorProvider open={open} setOpen={onOpenChange}>
      <Content />
    </AccountSelectorProvider>
  );
};

export default AccountSelector;
