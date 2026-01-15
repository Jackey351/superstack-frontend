import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { FC, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { VaultActionsProvider } from './context';
import { VaultActionsType } from './context/types';
import VaultActionsContent from './VaultActionsContent';
import { useActiveWallet } from '@/context/wallet';
import { useCrossMargin } from '@/context/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';
import Tooltip from '@/components/Tooltip';
import { useTranslations } from 'next-intl';

const VaultActionsModal: FC<{
  trigger?: React.ReactNode;
  type: VaultActionsType;
  open?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  initialVaultAddress?: string;
  initialValidatorAddress?: string;
}> = ({
  trigger,
  type,
  open,
  onOpenChange,
  initialVaultAddress,
  initialValidatorAddress,
}) => {
  const t = useTranslations();
  const { wallet, connect } = useActiveWallet();
  const [isOpen, setIsOpen] = useState(open || false);
  const { accountMode } = useCrossMargin();

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen && !wallet?.ethereumAddress) {
      connect();
      return;
    }
    setIsOpen(isOpen);
    onOpenChange?.(isOpen);
  };

  useEffect(() => {
    setIsOpen(open || false);
  }, [open]);

  if (
    accountMode === AccountMode.Unified &&
    [
      VaultActionsType.Deposit,
      VaultActionsType.HyperbeatDeposit,
      VaultActionsType.Stake,
    ].includes(type)
  ) {
    return (
      <Tooltip trigger={trigger} side="bottom">
        {t('order_type_unavailable_in_unified_mode')}
      </Tooltip>
    );
  }

  return (
    <VaultActionsProvider
      isOpen={isOpen}
      type={type}
      setIsOpen={handleOpenChange}
      initialVaultAddress={initialVaultAddress}
      initialValidatorAddress={initialValidatorAddress}
    >
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent
          className={cn(
            'bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 flex max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2',
          )}
        >
          <VaultActionsContent />
        </DialogContent>
      </Dialog>
    </VaultActionsProvider>
  );
};

export default VaultActionsModal;
