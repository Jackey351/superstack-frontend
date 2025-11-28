import React, { useCallback, useState, useMemo, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { VaultItem } from '@/api/vaults';
import { useVaultActionsContext } from '../context';
import { VaultActionsStep, VaultActionsType } from '../context/types';
import { useTranslations } from 'next-intl';
import { useVirtualizer } from '@tanstack/react-virtual';
import { cn } from '@/lib/utils';
import DisplayNumber from '@/components/DisplayNumber';
import VaultIcon from '@/public/vault.svg';
import { useVault } from '@/hooks/use-vault';
import { HLP_VAULT_ADDRESS } from '@/constants';

const rowHeight = 56;

const SelectVault = () => {
  const t = useTranslations();
  const [search, setSearch] = useState('');
  const {
    vault: { userVaultEquities, userVaultList, hlpVault },
  } = useVault();
  const {
    setSelectedVaultAddress,
    selectedVaultAddress,
    setCurrentStep,
    type,
  } = useVaultActionsContext();
  const parentRef = useRef<HTMLDivElement>(null);

  const filteredVaultList = useMemo(() => {
    let list: VaultItem[] = [];
    if (selectedVaultAddress === HLP_VAULT_ADDRESS) {
      list = hlpVault ? [hlpVault] : [];
    } else {
      list = userVaultList;
    }
    switch (type) {
      case VaultActionsType.Deposit:
        list = list;
        break;
      case VaultActionsType.Withdraw:
        list = list.filter((vault) =>
          userVaultEquities.some(
            (v) => v.vaultAddress === vault.summary.vaultAddress,
          ),
        );
        break;
    }
    if (search) {
      list = list.filter((item) =>
        item.summary.name.toLowerCase().includes(search.toLowerCase()),
      );
      return list.sort((a, b) => Number(b.summary.tvl) - Number(a.summary.tvl));
    }
    return list.sort((a, b) => Number(b.summary.tvl) - Number(a.summary.tvl));
  }, [
    hlpVault,
    search,
    selectedVaultAddress,
    type,
    userVaultEquities,
    userVaultList,
  ]);

  const rowVirtualizer = useVirtualizer({
    count: filteredVaultList.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
  });

  const handleVaultClick = useCallback(
    (vault: VaultItem) => () => {
      setSelectedVaultAddress(vault.summary.vaultAddress);
      setCurrentStep(VaultActionsStep.Start);
    },
    [setSelectedVaultAddress, setCurrentStep],
  );

  return (
    <div className="flex h-[400px] w-full flex-1 flex-col overflow-hidden">
      <div className="px-3 pt-4">
        <Input
          placeholder={`${t('Search vaults')}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 bg-black/40"
        />
      </div>
      <div
        className={cn(
          'grid w-full grid-cols-[70%_30%] px-4 pt-5',
          'text-xs text-slate-500',
        )}
      >
        <div>{t('Vault')}</div>
        <div className="text-right">
          {type === VaultActionsType.Deposit ? t('TVL') : t('Deposited')}
        </div>
      </div>
      <div ref={parentRef} className="h-full w-full overflow-auto px-4">
        <div
          className="relative flex w-full flex-col"
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualItem) => (
            <div
              key={virtualItem.key}
              className={cn(
                'absolute top-0 left-0 grid w-full',
                'cursor-pointer pt-5',
                'grid-cols-[70%_30%]',
              )}
              onClick={handleVaultClick(filteredVaultList[virtualItem.index])}
              style={{
                height: `${virtualItem.size}px`,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <div className="flex w-full items-center gap-2 overflow-hidden">
                <div className="flex size-7 min-w-7 items-center justify-center rounded-full bg-white/10">
                  <VaultIcon className="size-4 min-w-4" />
                </div>
                <span className="overflow-hidden text-sm text-ellipsis whitespace-nowrap">
                  {filteredVaultList[virtualItem.index].summary.name}
                </span>
              </div>
              {type === VaultActionsType.Deposit ? (
                <DisplayNumber
                  amount={filteredVaultList[virtualItem.index].summary.tvl}
                  prefix="$"
                  className="text-right text-sm"
                  noAbbreviationBelow={10000000000000000000}
                />
              ) : (
                <DisplayNumber
                  amount={
                    userVaultEquities.find(
                      (vault) =>
                        vault.vaultAddress ===
                        filteredVaultList[virtualItem.index].summary
                          .vaultAddress,
                    )?.equity ?? 0
                  }
                  prefix="$"
                  className="text-right text-sm"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelectVault;
