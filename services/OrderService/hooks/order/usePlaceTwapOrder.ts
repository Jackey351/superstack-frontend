import { useCallback } from 'react';
import {
  IOrderServiceContext,
  TokenChain,
  TokenView,
  TradeAction,
} from '../../types';
import { useActiveWallet } from '@/context/wallet';
import { makeHyperTwapOrder } from './makeHyperTwapOrder';
import { useTranslations } from 'next-intl';
import { useIsExported } from '@/context/exported';
import { useCheckBridge } from './useCheckBridge';
import { OrderStep, processOrder } from './processOrder';
import { useLighterAccount } from '@/services/lighter';
import { makeLighterTwapOrder } from './makeLighterTwapOrder';
import { useActiveWallet as useSuperstackWallet } from 'superstack-wallet-sdk';

export function usePlaceTwapOrder({
  payToken,
  receiveToken,
  form,
  tradeAction,
}: {
  payToken: TokenView;
  receiveToken: TokenView;
  tradeAction: TradeAction;
  form: IOrderServiceContext['form'];
}) {
  const t = useTranslations();
  const lighterAccountInfo = useLighterAccount();
  const [isExported] = useIsExported();
  const { wallet } = useActiveWallet();
  const { wallet: superstackWallet } = useSuperstackWallet();
  const handleCheckBridge = useCheckBridge({ payToken, receiveToken, form });

  const placeTwapOrder = useCallback(
    async (shouldShowToast = true) => {
      if (isExported) {
        throw new Error(t('restricted_from_export'));
      }
      if (!wallet?.ethereumAddress || !wallet?.solanaAddress) {
        throw new Error('Wallet not connected');
      }
      const steps: Array<OrderStep> = [handleCheckBridge()];

      switch (receiveToken.chain) {
        case TokenChain.HyperPerps:
        case TokenChain.HyperCore: {
          steps.push({
            disabled: false,
            step: () => {
              return makeHyperTwapOrder({
                payToken,
                receiveToken,
                values: form.getValues(),
                tradeAction,
                walletAddress: wallet.ethereumAddress,
                vaultAddress: !wallet.isHyperliquidMainEthereumAddress
                  ? wallet.ethereumAddress
                  : undefined,
                t,
              });
            },
            toastMessage: t('Placing_order_message'),
          });
          break;
        }
        case TokenChain.LighterPerps: {
          steps.push({
            disabled: false,
            step: () => {
              return makeLighterTwapOrder({
                wallet: superstackWallet!,
                payToken,
                receiveToken,
                values: form.getValues(),
                tradeAction,
                t,
                accountIndex: lighterAccountInfo?.account_index ?? 0,
                apiKeyIndex: 0,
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
      isExported,
      wallet?.ethereumAddress,
      wallet?.solanaAddress,
      wallet?.isHyperliquidMainEthereumAddress,
      handleCheckBridge,
      receiveToken,
      t,
      payToken,
      form,
      tradeAction,
      superstackWallet,
      lighterAccountInfo?.account_index,
    ],
  );

  return placeTwapOrder;
}
