import { useCallback } from 'react';
import {
  IOrderServiceContext,
  TokenChain,
  TokenView,
  TradeAction,
  TradeIntent,
} from '../../types';
import { useActiveWallet } from '@/context/wallet';
import { toast } from 'sonner';
import { makeHyperPerpsPositionTPSLOrder } from './makeHyperPerpsPositionTPSLOrder';
import { useSettings } from '@/hooks/use-settings';
import { useTranslations } from 'next-intl';
import { useOpenOrders } from '@/hooks/use-open-orders';
import { useIsExported } from '@/context/exported';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';

export function usePlacePositionTPSLOrder({
  receiveToken,
  form,
  tradeAction,
}: {
  receiveToken: TokenView;
  form: IOrderServiceContext['form'];
  tradeAction: TradeAction;
}) {
  const t = useTranslations();
  const { perpsFee } = useHyperliquidAccountInfo();
  const [isExported] = useIsExported();
  const { getPerpsTPSLOrders } = useOpenOrders();
  const { wallet } = useActiveWallet();
  const { spotSettings } = useSettings();
  const buyType = tradeAction.intent === TradeIntent.Open ? 'Buy' : 'Sell';
  const currentPreset =
    spotSettings?.[spotSettings.currentPreset]?.fields?.[buyType];

  const placePositionTPSLOrder = useCallback(
    async ({
      shouldShowToast = true,
      isPositionTPSL,
    }: {
      shouldShowToast?: boolean;
      isPositionTPSL: boolean;
    }) => {
      if (isExported) {
        throw new Error(t('restricted_from_export'));
      }
      if (!wallet?.ethereumAddress || !wallet?.solanaAddress) {
        throw new Error('Wallet not connected');
      }
      switch (receiveToken.chain) {
        case TokenChain.HyperPerps: {
          const { tpOrder, slOrder } = getPerpsTPSLOrders(receiveToken.symbol);
          const res = await makeHyperPerpsPositionTPSLOrder({
            receiveToken,
            values: form.getValues(),
            slippagePercent: Number(
              currentPreset[
                receiveToken.chain === TokenChain.HyperPerps
                  ? 'perpsSlippage'
                  : 'spotSlippage'
              ],
            ),
            alreadyHasTPOrder: !!tpOrder,
            alreadyHasSLOrder: !!slOrder,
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
            isPositionTPSL,
          });
          if (shouldShowToast) {
            toast.success(t('Order placed successfully'));
          }
          dispatchEvent(new Event('trade-success'));
          return res;
        }
        default:
          throw new Error(`Unsupported chain: ${receiveToken.chain}`);
      }
    },
    [
      currentPreset,
      form,
      getPerpsTPSLOrders,
      t,
      receiveToken,
      wallet?.ethereumAddress,
      wallet?.solanaAddress,
      wallet?.userId,
      isExported,
      perpsFee,
      wallet?.isHyperliquidMainEthereumAddress,
      wallet?.ethereumMainAddress,
      wallet?.isMainUnifiedMode,
    ],
  );

  return placePositionTPSLOrder;
}
