import React, { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { Info } from 'lucide-react';
import { useVaultActionsContext } from '../context';
import { VaultActionsStep } from '../context/types';
import { cn } from '@/lib/utils';
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from '@/components/ui/form';
import { toast } from 'sonner';
import { useActiveWallet } from '@/context/wallet';
import { hyperliquidService } from '@/services/hyperliquid';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import BigNumber from 'bignumber.js';
import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
import { useVault } from '@/hooks/use-vault';

const VaultDetails = () => {
  const { wallet, connect } = useActiveWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [nameIsFocused, setNameIsFocused] = useState(false);
  const [descriptionIsFocused, setDescriptionIsFocused] = useState(false);
  const { setCurrentStep, form, selectedToken } = useVaultActionsContext();
  const t = useTranslations();
  const {
    vault: { refetchVaultsData },
  } = useVault();

  const name = form.watch('info.name');
  const description = form.watch('info.description');
  const amountInUSD = form.watch('core.pay.amountInUSD');

  const isValid = name.length > 0 && description.length >= 10;
  const isNameLabelFloating = nameIsFocused || name.length > 0;
  const isDescriptionLabelFloating =
    descriptionIsFocused || description.length > 0;

  const handleNext = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isValid) {
        return;
      }
      if (!wallet?.ethereumAddress) {
        connect();
        return;
      }
      setIsLoading(true);
      const loadingToast = toast.loading(t('creatingVaultToast'));
      try {
        if (selectedToken?.isHyperSpotUSDC) {
          await collectHyperliquidBalance({
            walletAddress: wallet?.ethereumAddress,
            direction: 'toPerps',
            amount: amountInUSD,
            mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
            isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
          });
        }
        const res = await hyperliquidService.orders?.createVault(
          {
            name,
            description,
            initialUsd: BigNumber(amountInUSD)
              .times(1000000)
              .decimalPlaces(0)
              .toNumber(),
            nonce: Date.now(),
          },
          {
            mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
            isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
          },
        );
        processHyperliquidError(res);
        toast.success(t('createVaultSuccessToast'), {
          id: loadingToast,
        });
        setCurrentStep(VaultActionsStep.Finish);
        refetchVaultsData();
      } catch (error) {
        toast.error(
          (error as Error)?.message ||
            String(error) ||
            t('createVaultFailedToast'),
          {
            id: loadingToast,
          },
        );
      } finally {
        setIsLoading(false);
      }
    },
    [
      isValid,
      wallet?.ethereumAddress,
      t,
      connect,
      selectedToken?.isHyperSpotUSDC,
      name,
      description,
      amountInUSD,
      setCurrentStep,
      refetchVaultsData,
      wallet?.ethereumMainAddress,
      wallet?.isMainUnifiedMode,
    ],
  );

  return (
    <div className="flex w-full flex-1 flex-col gap-9 overflow-hidden px-4 pt-2 pb-5">
      <div className="flex flex-col">
        <FormField
          control={form.control}
          name="info.name"
          render={({ field }) => (
            <FormItem>
              <div
                className={cn(
                  'border-white-200 focus-visible:border-dark-700 relative h-13 w-full rounded-lg border bg-black/40',
                )}
              >
                <label
                  className={cn(
                    'pointer-events-none absolute left-3 text-slate-500 transition-all duration-200 ease-in-out',
                    isNameLabelFloating
                      ? 'top-0.5 py-1 text-xs'
                      : 'top-1/2 -translate-y-1/2 text-sm',
                  )}
                >
                  {t('Name')}
                </label>
                <FormControl>
                  <input
                    {...field}
                    className={cn(
                      'absolute w-full border-none bg-transparent pr-10 pb-2 pl-3 text-sm ring-0 focus:outline-none',
                      isNameLabelFloating
                        ? 'bottom-0'
                        : 'bottom-1/2 translate-y-1/2',
                    )}
                    onFocus={() => setNameIsFocused(true)}
                    onBlur={() => setNameIsFocused(false)}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="info.description"
          render={({ field }) => (
            <FormItem className="mt-4">
              <div
                className={cn(
                  'border-white-200 focus-visible:border-dark-700 relative min-h-13 w-full rounded-lg border bg-black/40',
                )}
              >
                <label
                  className={cn(
                    'pointer-events-none absolute left-3 text-slate-500 transition-all duration-200 ease-in-out',
                    isDescriptionLabelFloating
                      ? 'top-0.5 py-1 text-xs'
                      : 'top-1/2 -translate-y-1/2 text-sm',
                  )}
                >
                  {t('Description')}
                </label>
                <FormControl>
                  <textarea
                    {...field}
                    className={cn(
                      'absolute field-sizing-content w-full resize-none border-none bg-transparent pr-3 pb-2 pl-3 text-sm ring-0 focus:outline-none',
                      isDescriptionLabelFloating
                        ? 'bottom-0'
                        : 'bottom-1/2 translate-y-1/2',
                    )}
                    rows={1}
                    onFocus={() => setDescriptionIsFocused(true)}
                    onBlur={() => setDescriptionIsFocused(false)}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {!!description && description.length < 10 && (
          <span className="mt-2 px-1 text-xs text-red-500">
            {t('vault_description_min_length_info')}
          </span>
        )}
        <div className="mt-4 flex gap-1 text-xs text-slate-500">
          <Info className="size-4" />
          <span>{t('vault_details_info')}</span>
        </div>
        <Button
          disabled={!isValid || isLoading}
          className="mt-4 w-full rounded-full"
          size="lg"
          onClick={handleNext}
        >
          {isLoading ? t('Creating') : t('Create')}
        </Button>
      </div>
    </div>
  );
};

export default VaultDetails;
