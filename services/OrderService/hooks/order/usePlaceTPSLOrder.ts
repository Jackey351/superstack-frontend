import { useCallback } from 'react';
import {
  IOrderServiceContext,
  OrderType,
  TokenChain,
  TokenView,
  TradeAction,
  TradeIntent,
} from '../../types';
import { useActiveWallet } from '@/context/wallet';
import { toast } from 'sonner';
import { makeHyperPerpsTPSLOrder } from './makeHyperPerpsTPSL';
import { useSettings } from '@/hooks/use-settings';
import { useTranslations } from 'next-intl';
import { useIsExported } from '@/context/exported';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useLighterAccount } from '@/services/lighter';
import { makeLighterPerpsStopLossOrder } from './makeLighterPerpsStopLossOrder';

export function usePlaceTPSLOrder({
  orderType,
  token,
  form,
  tradeAction,
}: {
  orderType: OrderType;
  token: TokenView;
  form: IOrderServiceContext['form'];
  tradeAction: TradeAction;
}) {
  const t = useTranslations();
  const lighterAccountInfo = useLighterAccount();
  const [isExported] = useIsExported();
  const { wallet } = useActiveWallet();
  const { perpsFee } = useHyperliquidAccountInfo();
  const { spotSettings } = useSettings();
  const buyType = tradeAction.intent === TradeIntent.Open ? 'Buy' : 'Sell';
  const currentPreset =
    spotSettings?.[spotSettings.currentPreset]?.fields?.[buyType];

  const placeTPSLOrder = useCallback(
    async (shouldShowToast = true) => {
      if (isExported) {
        throw new Error(t('restricted_from_export'));
      }
      if (!wallet?.ethereumAddress || !wallet?.solanaAddress) {
        throw new Error('Wallet not connected');
      }
      switch (token.chain) {
        case TokenChain.HyperPerps: {
          const res = await makeHyperPerpsTPSLOrder({
            orderType,
            token,
            values: form.getValues(),
            tradeAction,
            slippagePercent: Number(
              currentPreset[
                token.chain === TokenChain.HyperPerps
                  ? 'perpsSlippage'
                  : 'spotSlippage'
              ],
            ),
            mainAddressForSigner: wallet.ethereumMainAddress ?? '',
            isUnifiedMode: wallet.isMainUnifiedMode ?? false,
            vaultAddress: !wallet.isHyperliquidMainEthereumAddress
              ? wallet.ethereumAddress
              : undefined,
            fee: {
              maker: perpsFee.maker,
              taker: perpsFee.taker,
            },
            userId: wallet.userId ?? '',
          });
          if (shouldShowToast) {
            toast.success(t('Order placed successfully'));
          }
          dispatchEvent(new Event('trade-success'));
          return res;
        }
        case TokenChain.LighterPerps: {
          const res = await makeLighterPerpsStopLossOrder({
            wallet: wallet.walletAPI!,
            orderType,
            token,
            values: form.getValues(),
            tradeAction,
            slippagePercent: Number(currentPreset.perpsSlippage),
            accountIndex: lighterAccountInfo?.account_index ?? 0,
          });
          if (shouldShowToast) {
            toast.success(t('Order placed successfully'));
          }
          dispatchEvent(new Event('trade-success'));
          return res;
        }
        default:
          throw new Error(`Unsupported chain: ${token.chain}`);
      }
    },
    [
      isExported,
      wallet?.ethereumAddress,
      wallet?.solanaAddress,
      wallet?.isHyperliquidMainEthereumAddress,
      wallet?.userId,
      token,
      t,
      orderType,
      form,
      tradeAction,
      currentPreset,
      perpsFee.maker,
      perpsFee.taker,
      wallet?.walletAPI,
      lighterAccountInfo?.account_index,
      wallet?.ethereumMainAddress,
      wallet?.isMainUnifiedMode,
    ],
  );

  return placeTPSLOrder;
}
