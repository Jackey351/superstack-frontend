import { useCallback } from 'react';
import {
  IOrderServiceContext,
  TokenChain,
  TokenView,
  TradeAction,
} from '../../types';
import { useActiveWallet } from '@/context/wallet';
import { makeHyperScaleOrder } from './makeHyperScaleOrder';
import { useTranslations } from 'next-intl';
import { useIsExported } from '@/context/exported';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useCollectHyperliquidBalance } from './useCollectHyperliquidBalance';
import { OrderStep, processOrder } from './processOrder';
import { useCollectHIP3Balance } from './useCollectHIP3Balance';

export function usePlaceScaleOrder({
  payToken,
  receiveToken,
  form,
  tradeAction,
}: {
  payToken: TokenView;
  receiveToken: TokenView;
  form: IOrderServiceContext['form'];
  tradeAction: TradeAction;
}) {
  const t = useTranslations();
  const [isExported] = useIsExported();
  const { wallet } = useActiveWallet();
  const { perpsFee, spotFee } = useHyperliquidAccountInfo();
  const handleCollectHyperliquidBalance = useCollectHyperliquidBalance({
    payToken,
    receiveToken,
    form,
  });
  const handleCollectHIP3Balance = useCollectHIP3Balance({
    payToken,
    receiveToken,
    form,
  });
  const placeScaleOrder = useCallback(
    async (shouldShowToast = true) => {
      if (isExported) {
        throw new Error(t('restricted_from_export'));
      }
      if (!wallet?.ethereumAddress || !wallet?.solanaAddress) {
        throw new Error('Wallet not connected');
      }
      const steps: Array<OrderStep> = [
        handleCollectHyperliquidBalance(),
        handleCollectHIP3Balance(),
      ];
      switch (receiveToken.chain) {
        case TokenChain.HyperPerps: {
          steps.push({
            disabled: false,
            step: () => {
              return makeHyperScaleOrder({
                payToken,
                receiveToken,
                values: form.getValues(),
                tradeAction,
                mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                vaultAddress: !wallet.isHyperliquidMainEthereumAddress
                  ? wallet.ethereumAddress
                  : undefined,
                t,
                fee: {
                  maker: perpsFee.maker,
                  taker: perpsFee.taker,
                },
                userId: wallet.userId ?? '',
              });
            },
            toastMessage: t('Placing_order_message'),
          });
          break;
        }
        case TokenChain.HyperCore: {
          steps.push({
            disabled: false,
            step: () => {
              return makeHyperScaleOrder({
                payToken,
                receiveToken,
                values: form.getValues(),
                tradeAction,
                mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                vaultAddress: !wallet.isHyperliquidMainEthereumAddress
                  ? wallet.ethereumAddress
                  : undefined,
                t,
                fee: {
                  maker: spotFee.maker,
                  taker: spotFee.taker,
                },
                userId: wallet.userId ?? '',
              });
            },
            toastMessage: t('Placing_order_message'),
          });
          break;
        }
        default:
          throw new Error(`Unsupported chain: ${payToken.chain}`);
      }
      const result = await processOrder({ steps, shouldShowToast, t });

      dispatchEvent(new Event('trade-success'));

      return result;
    },
    [
      form,
      isExported,
      payToken,
      perpsFee.maker,
      perpsFee.taker,
      receiveToken,
      spotFee.maker,
      spotFee.taker,
      t,
      tradeAction,
      wallet?.ethereumAddress,
      wallet?.solanaAddress,
      wallet?.isHyperliquidMainEthereumAddress,
      handleCollectHyperliquidBalance,
      handleCollectHIP3Balance,
      wallet?.userId,
      wallet?.ethereumMainAddress,
      wallet?.isMainUnifiedMode,
    ],
  );

  return placeScaleOrder;
}
