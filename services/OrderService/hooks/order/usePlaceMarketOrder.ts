import { useCallback } from 'react';
import {
  IOrderServiceContext,
  TokenChain,
  TradeIntent,
  OrderType,
  TradeAction,
  TokenView,
} from '../../types';
import { makeHyperCoreOrder } from './makeHyperCoreOrder';
import { useActiveWallet } from '@/context/wallet';
import { makeHyperPerpsOrder } from './makeHyperPerpsOrder';
import { useSettings } from '@/hooks/use-settings';
import { makeJupiterMarketOrder } from './makeJupiterMarketOrder';
import { makeHyperEVMMarketOrder } from './makeHyperEVMMarketOrder';
import { useBridge } from '../bridge/useBridge';
import { useTranslations } from 'next-intl';
import BigNumber from 'bignumber.js';
import {
  SOL_BALANCE_THRESHOLD_FOR_BRIDGE_WHEN_BUY_SPOT_USING_USDC,
  USDC_AMOUNT_FOR_BRIDGE_WHEN_BUY_SPOT_USING_USDC,
} from '@/constants';
import { useBalance } from '@/hooks/use-balance';
import { useIsExported } from '@/context/exported';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { OrderStep, processOrder } from './processOrder';
import { useCollectHyperliquidBalance } from './useCollectHyperliquidBalance';
import { useLighterAccount } from '@/services/lighter';
import { makeLighterPerpsOrder } from './makeLighterPerpsOrder';
import { useCollectHIP3Balance } from './useCollectHIP3Balance';

export function usePlaceMarketOrder({
  orderType,
  payToken,
  receiveToken,
  tradingToken,
  form,
  tradeAction,
}: {
  orderType: OrderType;
  payToken: TokenView;
  receiveToken: TokenView;
  tradingToken: TokenView;
  tradeAction: TradeAction;
  form: IOrderServiceContext['form'];
}) {
  const t = useTranslations();
  const { perpsFee, spotFee } = useHyperliquidAccountInfo();
  const lighterAccountInfo = useLighterAccount();
  const [isExported] = useIsExported();
  const { wallet } = useActiveWallet();
  const { spotSettings } = useSettings();
  const { solBalance } = useBalance();
  const buyType = tradeAction.intent === TradeIntent.Open ? 'Buy' : 'Sell';
  const handleBridge = useBridge();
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
  const currentPreset =
    spotSettings?.[spotSettings.currentPreset]?.fields?.[buyType];

  const placeMarketOrder = useCallback(
    async (shouldShowToast = true) => {
      if (isExported) {
        throw new Error(t('restricted_from_export'));
      }
      if (
        !wallet?.ethereumAddress ||
        !wallet?.solanaAddress ||
        !wallet?.walletAPI
      ) {
        throw new Error('Wallet not connected');
      }
      const steps: Array<OrderStep> = [
        handleCollectHyperliquidBalance(),
        handleCollectHIP3Balance(),
      ];

      switch (tradingToken.chain) {
        case TokenChain.HyperPerps: {
          steps.push({
            disabled: false,
            step: () => {
              return makeHyperPerpsOrder({
                orderType,
                payToken,
                receiveToken,
                values: form.getValues(),
                tradeAction,
                mainAddressForSigner: wallet.ethereumMainAddress ?? '',
                isUnifiedMode: wallet.isMainUnifiedMode ?? false,
                vaultAddress: !wallet.isHyperliquidMainEthereumAddress
                  ? wallet.ethereumAddress
                  : undefined,
                slippagePercent: Number(currentPreset.perpsSlippage),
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
              return makeHyperCoreOrder({
                orderType,
                payToken,
                receiveToken,
                values: form.getValues(),
                tradeAction,
                slippagePercent: Number(currentPreset.spotSlippage),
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
        case TokenChain.LighterPerps: {
          steps.push({
            disabled: false,
            step: () => {
              return makeLighterPerpsOrder({
                wallet: wallet.walletAPI!,
                orderType,
                payToken,
                receiveToken,
                values: form.getValues(),
                tradeAction,
                slippagePercent: Number(currentPreset.perpsSlippage),
                t,
                accountIndex: lighterAccountInfo?.account_index ?? 0,
                apiKeyIndex: 0,
              });
            },
            toastMessage: t('Placing_order_message'),
          });
          break;
        }
        case TokenChain.Solana: {
          const isOpenPosition = tradeAction.intent === TradeIntent.Open;
          if (
            isOpenPosition &&
            payToken.isSolanaUSDC &&
            BigNumber(solBalance).isLessThan(
              SOL_BALANCE_THRESHOLD_FOR_BRIDGE_WHEN_BUY_SPOT_USING_USDC,
            )
          ) {
            steps.push({
              disabled: false,
              step: () => {
                return handleBridge({
                  sourceNetwork: 'solana_usdc',
                  sourceAddress: wallet.solanaAddress!,
                  targetAddress: wallet.solanaAddress!,
                  targetNetwork: 'solana',
                  uiAmount: USDC_AMOUNT_FOR_BRIDGE_WHEN_BUY_SPOT_USING_USDC,
                });
              },
              toastMessage: t('Bridge_USDC_to_SOL'),
            });
          }
          steps.push({
            disabled: false,
            step: () => {
              const values = form.getValues();
              return makeJupiterMarketOrder({
                payToken,
                receiveToken,
                values: {
                  payAmountInNative: values.core.pay.amountInNative,
                },
                tradeAction,
                solanaAddress: wallet.solanaAddress,
                userId: wallet.userId ?? '',
                wallet: wallet.walletAPI!,
                dynamicSlippage: false,
                slippagePercent: Number(currentPreset.spotSlippage),
                priority: currentPreset.priority,
              });
            },
            toastMessage: t('Placing_order_message'),
          });
          break;
        }
        case TokenChain.HyperEVM: {
          steps.push({
            disabled: false,
            step: () => {
              return makeHyperEVMMarketOrder({
                orderType,
                payToken,
                receiveToken,
                values: form.getValues(),
                tradeAction,
                ethereumAddress: wallet.ethereumAddress,
                slippagePercent: Number(currentPreset.spotSlippage),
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
      wallet,
      payToken,
      receiveToken,
      tradingToken,
      handleCollectHyperliquidBalance,
      handleCollectHIP3Balance,
      t,
      orderType,
      form,
      tradeAction,
      currentPreset.perpsSlippage,
      currentPreset.spotSlippage,
      currentPreset.priority,
      perpsFee.maker,
      perpsFee.taker,
      spotFee.maker,
      spotFee.taker,
      solBalance,
      handleBridge,
      lighterAccountInfo,
    ],
  );

  return placeMarketOrder;
}
