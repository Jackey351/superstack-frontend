import VaultActionsModal from '@/app/vaults/components/VaultActions';
import { VaultActionsType } from '@/app/vaults/components/VaultActions/context/types';
import { Button } from '@/components/ui/button';
import {
  useAllVaultPositions,
  VaultOrStakeItem,
} from '@/context/vault/useAllVaultPositions';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { useActiveWallet } from '@/context/wallet';

export function useVaultPositionsTable() {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const { data: _vaultPositionsData, isLoading: vaultPositionsLoading } =
    useAllVaultPositions();

  // remove hype token from the list
  const vaultPositionsData = useMemo(() => {
    return _vaultPositionsData.filter((item) => item.type !== 'token');
  }, [_vaultPositionsData]);

  const vaultPositionsColumns = useMemo(() => {
    return [
      {
        header: (
          <BasicTextHeader
            title={`${t('Vault')}/${t('Validator')}`}
            align="left"
          />
        ),
        cell: (row: VaultOrStakeItem) => {
          return (
            <Link href={row.href}>
              <BasicTextCell
                text={row.name}
                align="left"
                className="font-sans text-sm!"
              />
            </Link>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Balance')} align="left" />,
        cell: (row: VaultOrStakeItem) => {
          return row.amountInUSD ? (
            <BasicNumberCell amount={row.amountInUSD} prefix="$" align="left" />
          ) : (
            <div className="text-slate-500">-</div>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('PnL')} align="left" />,
        cell: (row: VaultOrStakeItem) => {
          return row.pnlAllTime === undefined ? (
            '-'
          ) : (
            <BasicNumberCell
              amount={row.pnlAllTime ?? 0}
              prefix="$"
              colored
              align="left"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title="" align="left" />,
        cell: (row: VaultOrStakeItem) => {
          if (!wallet?.isHyperliquidMainEthereumAddress) return null;

          const trigger = (
            <Button variant="redText" className="text-left font-sans text-sm">
              {t('Close')}
            </Button>
          );

          return (
            <div className="flex items-center justify-start">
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
        },
      },
    ];
  }, [t, wallet?.isHyperliquidMainEthereumAddress]);

  return {
    vaultPositionsColumns,
    vaultPositionsData,
    vaultPositionsLoading: vaultPositionsLoading,
    vaultPositionsError: null,
    handleVaultPositionsRowClick: () => {
      return;
    },
  };
}
