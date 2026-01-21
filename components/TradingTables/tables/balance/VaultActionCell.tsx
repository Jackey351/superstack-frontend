import VaultActionsModal from '@/app/vaults/components/VaultActions';
import { VaultActionsType } from '@/app/vaults/components/VaultActions/context/types';
import { Button } from '@/components/ui/button';
import { VaultOrStakeItem } from '@/context/vault/useAllVaultPositions';
import { ActiveWalletInfo } from '@/context/wallet/types';
import { useTranslations } from 'next-intl';

export const VaultActionCell = ({
  row,
  wallet,
}: {
  row: VaultOrStakeItem;
  wallet?: ActiveWalletInfo;
}) => {
  const t = useTranslations();
  if (!wallet?.isHyperliquidMainEthereumAddress) return null;

  const trigger = (
    <Button
      variant="destructive"
      className="h-[30px] px-3 text-left font-sans text-xs lg:h-6 lg:px-2"
    >
      {t('Close')}
    </Button>
  );

  return (
    <div className="flex items-center justify-start gap-2 lg:px-3">
      <VaultActionsModal
        type={
          row.provider === 'hyperbeat'
            ? VaultActionsType.HyperbeatWithdraw
            : row.type === 'vault'
              ? VaultActionsType.Withdraw
              : VaultActionsType.Unstake
        }
        initialVaultAddress={row.address}
        initialValidatorAddress={row.address}
        trigger={trigger}
      />
    </div>
  );
};
