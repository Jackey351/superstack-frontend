import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { FC, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { BorrowActionsProvider } from './context';
import { BorrowActionsType } from './context/types';
import BorrowActionsContent from './BorrowActionsContent';
import { useActiveWallet } from 'superstack-wallet-sdk';
import { useWalletConnectContext } from '@/components/WalletConnect/context';
import { BaseToken } from '@/services/OrderService/types';
import { TradingTokenParams } from '@/services/OrderService/hooks/useToken/types';

const BorrowActionsModal: FC<{
  trigger?: React.ReactNode;
  type: BorrowActionsType;
  open?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  collateralToken?: TradingTokenParams;
  borrowToken?: BaseToken;
}> = ({ trigger, type, open, onOpenChange, collateralToken, borrowToken }) => {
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
    <BorrowActionsProvider
      isOpen={isOpen}
      type={type}
      setIsOpen={handleOpenChange}
      collateralToken={collateralToken}
      borrowToken={borrowToken}
    >
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent
          className={cn(
            'bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 flex max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2',
          )}
        >
          <BorrowActionsContent />
        </DialogContent>
      </Dialog>
    </BorrowActionsProvider>
  );
};

export default BorrowActionsModal;
