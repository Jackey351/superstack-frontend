import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { FC, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { SubAccountTransferProvider } from './context';
import { SubAccountTransferType } from './context/types';
import Content from './Content';
import { useActiveWallet } from 'superstack-wallet-sdk';
import { useWalletConnectContext } from '@/components/WalletConnect/context';

const SubAccountTransferModal: FC<{
  trigger?: React.ReactNode;
  type: SubAccountTransferType;
  open?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  initialAccountAddress?: string;
  initialAccountIndex?: number;
}> = ({
  trigger,
  type,
  open,
  onOpenChange,
  initialAccountAddress,
  initialAccountIndex,
}) => {
  const { wallet } = useActiveWallet();
  const [isOpen, setIsOpen] = useState(open || false);
  const { setIsOpen: setIsOpenWalletConnect } = useWalletConnectContext();

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen && !wallet?.ethereumAddress) {
      setIsOpenWalletConnect(true);
      return;
    }
    setIsOpen(isOpen);
    onOpenChange?.(isOpen);
  };

  useEffect(() => {
    setIsOpen(open || false);
  }, [open]);

  return (
    <SubAccountTransferProvider
      isOpen={isOpen}
      type={type}
      setIsOpen={handleOpenChange}
      initialAccountAddress={initialAccountAddress}
      initialAccountIndex={initialAccountIndex}
    >
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent
          className={cn(
            'bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 flex max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2',
          )}
        >
          <Content />
        </DialogContent>
      </Dialog>
    </SubAccountTransferProvider>
  );
};

export default SubAccountTransferModal;
