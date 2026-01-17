import { useCallback, useState } from 'react';
import { useVaultActionsContext } from '../../context';
import { useTranslations } from 'next-intl';
import { VaultActionsStep, VaultActionsType } from '../../context/types';
import { toast } from 'sonner';
import { useVault } from '@/hooks/use-vault';
import { useCoinPrice } from '@/hooks/use-coin-price';
import { depositToHyperliquidVault } from './hyperliquid/depositToHyperliquidVault';
import { withdrawFromHyperliquidVault } from './hyperliquid/withdrawFromHyperliquidVault';
import { stakeToHyperliquidValidator } from './hyperliquid/stakeToHyperliquidValidator';
import { unstakeFromHyperliquidValidator } from './hyperliquid/unstakeFromHyperliquidValidator';
import { withdrawToHyperliquidSpot } from './hyperliquid/withdrawToHyperliquidSpot';
import { getToastMap } from './toastMap';
import { useAfterSubmit } from './useAfterSubmit';
import { useBeforeSubmit } from './useBeforeSubmit';
import { useActiveWallet } from '@/context/wallet';
import { depositToHyperbeat } from './hyperbeat/depositToHyperbeat';
import { withdrawFromHyperbeat } from './hyperbeat/withdrawFromHyperbeat';
import { AxiosError } from 'axios';
import { useGas } from '@/services/hyperevm/hooks/useGas';

export const useSubmit = () => {
  const [isLoading, setIsLoading] = useState(false);
  const {
    setCurrentStep,
    stepIsValid,
    type,
    selectedVaultAddress,
    selectedValidatorAddress,
    selectedToken,
    selectedDestinationToken,
    form,
    hyperbeatWithdrawType,
  } = useVaultActionsContext();
  const amountInUSD = form.watch('core.pay.amountInUSD');
  const amountInNativeDecimals = form.watch('core.pay.amountInNativeDecimals');
  const amountInNative = form.watch('core.pay.amountInNative');
  const t = useTranslations();
  const {
    stake: { delegatorSummary },
  } = useVault();
  const { hypeWeiDecimals } = useCoinPrice();
  const handleBeforeSubmit = useBeforeSubmit(setIsLoading);
  const handleAfterSubmit = useAfterSubmit();
  const { wallet } = useActiveWallet();
  const handleGas = useGas();

  const handleSubmit = useCallback(
    async (e: React.MouseEvent) => {
      if (!stepIsValid || !wallet?.ethereumAddress || !wallet?.walletAPI) {
        return;
      }
      const { loadingToast, amount } = handleBeforeSubmit(e);
      try {
        switch (type) {
          case VaultActionsType.Create: {
            setCurrentStep(VaultActionsStep.EditDescription);
            break;
          }
          case VaultActionsType.Deposit: {
            await depositToHyperliquidVault({
              walletAddress: wallet.ethereumAddress,
              selectedToken,
              selectedVaultAddress,
              amountInUSD,
              mainAddressForSigner: wallet.ethereumMainAddress!,
              isUnifiedMode: wallet.isMainUnifiedMode!,
            });
            break;
          }
          case VaultActionsType.Withdraw: {
            await withdrawFromHyperliquidVault({
              selectedVaultAddress,
              amountInUSD,
              mainAddressForSigner: wallet.ethereumMainAddress!,
              isUnifiedMode: wallet.isMainUnifiedMode!,
            });
            break;
          }
          case VaultActionsType.Stake: {
            await stakeToHyperliquidValidator({
              selectedValidatorAddress,
              amountInNativeDecimals,
              delegatorSummary,
              hypeWeiDecimals,
              mainAddressForSigner: wallet.ethereumMainAddress!,
              isUnifiedMode: wallet.isMainUnifiedMode!,
            });
            break;
          }
          case VaultActionsType.Unstake: {
            await unstakeFromHyperliquidValidator({
              selectedValidatorAddress,
              amountInNativeDecimals,
              mainAddressForSigner: wallet.ethereumMainAddress!,
              isUnifiedMode: wallet.isMainUnifiedMode!,
            });
            break;
          }
          case VaultActionsType.WithdrawToSpot: {
            await withdrawToHyperliquidSpot({
              amountInNativeDecimals,
              mainAddressForSigner: wallet.ethereumMainAddress!,
              isUnifiedMode: wallet.isMainUnifiedMode!,
            });
            break;
          }
          case VaultActionsType.HyperbeatDeposit: {
            await depositToHyperbeat({
              selectedToken,
              selectedVaultAddress,
              amountInNative,
              ensureGas: handleGas,
              superstackWallet: wallet?.walletAPI,
              walletAddress: wallet.ethereumAddress,
              mainAddressForSigner: wallet.ethereumMainAddress!,
              isUnifiedMode: wallet.isMainUnifiedMode!,
            });
            break;
          }
          case VaultActionsType.HyperbeatWithdraw: {
            await withdrawFromHyperbeat({
              selectedToken,
              selectedDestinationToken,
              selectedVaultAddress,
              amountInNative,
              ensureGas: handleGas,
              superstackWallet: wallet?.walletAPI,
              mode: hyperbeatWithdrawType,
              walletAddress: wallet.ethereumAddress,
            });
            break;
          }
        }
        handleAfterSubmit({
          loadingToast,
          amount,
        });
      } catch (error) {
        const { errorToastMap } = getToastMap(t, amount);
        toast.error(
          (error as AxiosError<{ error: string }>)?.response?.data?.error ||
            (error as Error)?.message ||
            String(error) ||
            errorToastMap[type],
          {
            id: loadingToast,
          },
        );
      } finally {
        setIsLoading(false);
      }
    },
    [
      amountInNative,
      amountInNativeDecimals,
      amountInUSD,
      delegatorSummary,
      handleAfterSubmit,
      handleBeforeSubmit,
      handleGas,
      hypeWeiDecimals,
      hyperbeatWithdrawType,
      selectedToken,
      selectedDestinationToken,
      selectedValidatorAddress,
      selectedVaultAddress,
      setCurrentStep,
      stepIsValid,
      t,
      type,
      wallet,
    ],
  );

  return {
    handleSubmit,
    isLoading,
  };
};
