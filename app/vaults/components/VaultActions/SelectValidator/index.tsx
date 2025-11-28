import React, { useCallback, useState, useMemo, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { useVaultActionsContext } from '../context';
import { VaultActionsStep, VaultActionsType } from '../context/types';
import { useTranslations } from 'next-intl';
import { useVirtualizer } from '@tanstack/react-virtual';
import { cn } from '@/lib/utils';
import DisplayNumber from '@/components/DisplayNumber';
import ValidatorIcon from '@/public/validator.svg';
import { ValidatorItem } from '@/context/vault/hyperliquid/getValidatorList';
import { useVault } from '@/hooks/use-vault';
import { useCoinPrice } from '@/hooks/use-coin-price';

const rowHeight = 56;

const SelectValidator = () => {
  const t = useTranslations();
  const [search, setSearch] = useState('');
  const { hypeToUsdc } = useCoinPrice();
  const {
    stake: { validatorsList },
  } = useVault();
  const { setSelectedValidatorAddress, setCurrentStep, type } =
    useVaultActionsContext();
  const parentRef = useRef<HTMLDivElement>(null);

  const filteredValidatorList = useMemo(() => {
    let list: ValidatorItem[] = [];
    switch (type) {
      case VaultActionsType.Stake: {
        list = validatorsList.data;
        break;
      }
      case VaultActionsType.Unstake: {
        list = validatorsList.data.filter(
          (validator) => Number(validator.userStake) > 0,
        );
        break;
      }
    }
    if (search) {
      list = list.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase()),
      );
      return list.sort((a, b) => Number(b.apr) - Number(a.apr));
    }
    return list.sort((a, b) => Number(b.apr) - Number(a.apr));
  }, [search, type, validatorsList.data]);

  const rowVirtualizer = useVirtualizer({
    count: filteredValidatorList.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
  });

  const handleValidatorClick = useCallback(
    (validator: ValidatorItem) => () => {
      setSelectedValidatorAddress(validator.validator);
      setCurrentStep(VaultActionsStep.Start);
    },
    [setSelectedValidatorAddress, setCurrentStep],
  );

  return (
    <div className="flex h-[400px] w-full flex-1 flex-col overflow-hidden">
      <div className="px-3 pt-4">
        <Input
          placeholder={`${t('Search validators')}...`}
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
        <div>{t('Validator')}</div>
        <div className="text-right">
          {type === VaultActionsType.Stake ? t('APR') : t('Staked')}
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
              onClick={handleValidatorClick(
                filteredValidatorList[virtualItem.index],
              )}
              style={{
                height: `${virtualItem.size}px`,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <div className="flex w-full items-center gap-2 overflow-hidden">
                <div className="flex size-7 min-w-7 items-center justify-center rounded-full bg-white/10">
                  <ValidatorIcon className="size-4 min-w-4" />
                </div>
                <span className="overflow-hidden text-sm text-ellipsis whitespace-nowrap">
                  {filteredValidatorList[virtualItem.index].name}
                </span>
              </div>
              {type === VaultActionsType.Stake ? (
                <DisplayNumber
                  amount={
                    Number(filteredValidatorList[virtualItem.index].apr) * 100
                  }
                  suffix="%"
                  className="text-right text-sm"
                  noAbbreviationBelow={10000000000000000000}
                />
              ) : (
                <DisplayNumber
                  amount={
                    Number(filteredValidatorList[virtualItem.index].userStake) *
                    Number(hypeToUsdc)
                  }
                  prefix="$"
                  className="text-right text-sm"
                  noAbbreviationBelow={10000000000000000000}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelectValidator;
