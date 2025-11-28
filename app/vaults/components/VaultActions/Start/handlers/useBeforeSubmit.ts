import { useCallback } from 'react';
import { useVaultActionsContext } from '../../context';
import { VaultActionsType } from '../../context/types';
import { toast } from 'sonner';
import { getToastMap } from './toastMap';
import { useTranslations } from 'next-intl';

export function useBeforeSubmit(setIsLoading: (isLoading: boolean) => void) {
  const { type, selectedToken, form } = useVaultActionsContext();
  const amountInNative = form.watch('core.pay.amountInNative');
  const t = useTranslations();

  const handleBeforeSubmit = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      let loadingToast: string | number | undefined;
      const amount = `${amountInNative} ${selectedToken?.symbol}`;
      const { loadingToastMap } = getToastMap(t, amount);
      if (![VaultActionsType.Create].includes(type)) {
        loadingToast = toast.loading(loadingToastMap[type]);
        setIsLoading(true);
      }
      return {
        loadingToast,
        amount,
      };
    },
    [amountInNative, selectedToken?.symbol, setIsLoading, t, type],
  );

  return handleBeforeSubmit;
}
