import { hyperliquidService } from '@/services/hyperliquid';
import { UpdateLeverageParameters } from '@nktkas/hyperliquid';
import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useActiveWallet } from '@/context/wallet';
import { omit } from 'lodash-es';

export function useUpdateLeverage() {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const [isUpdatingLeverage, setIsUpdatingLeverage] = useState(false);
  const [isCommittingLeverage, setIsCommittingLeverage] = useState(false);

  const updateLeverage = useCallback(
    async (
      params: UpdateLeverageParameters & { symbol: string },
      config: {
        shouldShowSuccessToast?: boolean;
        shouldShowErrorToast?: boolean;
        marginErrorMessage?: boolean;
      } = {
        shouldShowSuccessToast: false,
        shouldShowErrorToast: true,
      },
    ) => {
      try {
        setIsCommittingLeverage(true);
        setIsUpdatingLeverage(false);
        const resLeverage = await hyperliquidService.orders.updateLeverage(
          omit(params, 'symbol'),
          {
            vaultAddress: !wallet?.isHyperliquidMainEthereumAddress
              ? wallet?.ethereumAddress
              : undefined,
            mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
            isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
          },
        );
        if (resLeverage?.status !== 'ok') {
          throw new Error(resLeverage?.response ?? 'Failed to update leverage');
        }
        // recordActivity({
        //   wallet_address: wallet?.ethereumAddress ?? '',
        //   activities: {
        //     leverageUpdates: {
        //       symbol: params.symbol,
        //       type: params.isCross ? LeverageType.CROSS : LeverageType.ISOLATED,
        //       value: params.leverage,
        //     },
        //   },
        // });
        if (config.shouldShowSuccessToast) {
          toast.success(t('Leverage updated successfully'));
        }
      } catch (error) {
        let message = (error as Error)?.message ?? 'Failed to update leverage';
        if (/User or API Wallet.*does not exist/.test(message)) {
          message = config.marginErrorMessage
            ? t('Deposit to adjust margin mode')
            : t('Deposit to adjust leverage');
        }
        if (config.shouldShowErrorToast) {
          toast.error(message);
        }
        throw new Error(message);
      } finally {
        setTimeout(() => {
          setIsCommittingLeverage(false);
        }, 1000);
      }
    },
    [
      t,
      wallet?.ethereumAddress,
      wallet?.isHyperliquidMainEthereumAddress,
      wallet?.ethereumMainAddress,
      wallet?.isMainUnifiedMode,
    ],
  );

  return {
    isUpdatingLeverage,
    updateLeverage,
    isCommittingLeverage,
    setIsUpdatingLeverage,
  };
}
