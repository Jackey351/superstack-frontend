import { useSettings } from '@/hooks/use-settings';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { TokenChain } from '@/services/OrderService/types';
import { useMemo } from 'react';
import numbro from 'numbro';
import { isValidNumber } from '@/lib/isValidNumber';

export function useQuickInputs() {
  const { tradingToken, isLongOrder } = useOrderService();
  const { spotSettings } = useSettings();
  const currentPreset = useMemo(
    () => spotSettings[spotSettings.currentPreset],
    [spotSettings],
  );

  const openPositionInputs = useMemo(() => {
    const keys = [
      { key: 'one', shortcut: 'A' },
      { key: 'two', shortcut: 'S' },
      { key: 'three', shortcut: 'D' },
      { key: 'four', shortcut: 'F' },
    ] as const;
    switch (tradingToken.chain) {
      case TokenChain.HyperPerps:
      case TokenChain.LighterPerps: {
        return keys.map((i) => {
          const amount = isLongOrder
            ? currentPreset.longInputAmount.fields[i.key]
            : currentPreset.shortInputAmount.fields[i.key];
          return {
            amount,
            shortcut: i.shortcut,
            label: isValidNumber(amount)
              ? `$${numbro(amount).format({
                  thousandSeparated: true,
                  trimMantissa: true,
                  mantissa: 2,
                  average: Number(amount) >= 1000,
                })}`
              : '',
          };
        });
      }
      case TokenChain.HyperCore:
      case TokenChain.HyperEVM:
      case TokenChain.Solana: {
        return keys.map((i) => {
          const amount = currentPreset.buyInputAmount.fields[i.key];
          return {
            amount,
            shortcut: i.shortcut,
            label: isValidNumber(amount)
              ? `$${numbro(amount).format({
                  thousandSeparated: true,
                  trimMantissa: true,
                  mantissa: 2,
                  average: Number(amount) >= 1000,
                })}`
              : '',
          };
        });
      }
    }
  }, [
    currentPreset.buyInputAmount.fields,
    currentPreset.longInputAmount.fields,
    currentPreset.shortInputAmount.fields,
    isLongOrder,
    tradingToken.chain,
  ]);
  const closePositionInputs = useMemo(() => {
    const keys = [
      { key: 'one', shortcut: 'Z' },
      { key: 'two', shortcut: 'X' },
      { key: 'three', shortcut: 'C' },
      { key: 'four', shortcut: 'V' },
    ] as const;
    switch (tradingToken.chain) {
      case TokenChain.HyperPerps:
      case TokenChain.LighterPerps: {
        return keys.map((i) => {
          const amount = currentPreset.closeLongPercentAmount[i.key];
          return {
            amount,
            shortcut: i.shortcut,
            label: `${amount}%`,
          };
        });
      }
      case TokenChain.HyperCore:
      case TokenChain.HyperEVM:
      case TokenChain.Solana: {
        return keys.map((i) => {
          const amount = currentPreset.sellPercentAmount[i.key];
          return {
            amount,
            shortcut: i.shortcut,
            label: `${amount}%`,
          };
        });
      }
    }
  }, [
    currentPreset.closeLongPercentAmount,
    currentPreset.sellPercentAmount,
    tradingToken.chain,
  ]);

  return useMemo(
    () => ({
      openPositionInputs,
      closePositionInputs,
    }),
    [openPositionInputs, closePositionInputs],
  );
}
