import { useActiveWallet } from '@/context/wallet';
import { BaseToken, IOrderServiceContext, TokenChain } from '../../types';
import { TokenView } from '../../types';
import { useCallback } from 'react';
import { collectHyperliquidBalance } from '../bridge/collectHyperliquidBalance';
import { useTranslations } from 'next-intl';

export function useCollectHyperliquidBalance({
  payToken,
  receiveToken,
  form,
}: {
  payToken: TokenView;
  receiveToken: TokenView;
  form: IOrderServiceContext['form'];
}) {
  const { wallet } = useActiveWallet();
  const t = useTranslations();

  const handleCollectHyperliquidBalance = useCallback(() => {
    if (!wallet?.ethereumAddress) {
      throw new Error('Wallet not connected');
    }
    if (payToken.chain === receiveToken.chain) {
      return {
        disabled: true,
        step: () => Promise.resolve(),
        toastMessage: '',
      };
    }
    const formValues = form.getValues();
    switch (payToken.chain) {
      case TokenChain.HyperPerps: {
        if (receiveToken.chain === TokenChain.HyperCore) {
          return {
            disabled: false,
            step: () =>
              collectHyperliquidBalance({
                walletAddress: wallet.ethereumAddress,
                direction: 'toSpot',
                amount: formValues.core.pay.amountInNative,
              }),
            toastMessage: t('converting_to', {
              receiveToken: BaseToken.HyperSpotUSDC,
            }),
          };
        }
        return {
          disabled: true,
          step: () => Promise.resolve(),
          toastMessage: '',
        };
      }
      case TokenChain.HyperCore: {
        if (
          receiveToken.chain === TokenChain.HyperPerps &&
          receiveToken.collateralTokenIndex === 0
        ) {
          return {
            disabled: false,
            step: () =>
              collectHyperliquidBalance({
                walletAddress: wallet.ethereumAddress,
                direction: 'toPerps',
                amount: formValues.core.pay.marginInNative,
              }),
            toastMessage: t('converting_to', {
              receiveToken: BaseToken.HyperPerpsUSDC,
            }),
          };
        }
        return {
          disabled: true,
          step: () => Promise.resolve(),
          toastMessage: '',
        };
      }
      default: {
        return {
          disabled: true,
          step: () => Promise.resolve(),
          toastMessage: '',
        };
      }
    }
  }, [
    wallet?.ethereumAddress,
    payToken.chain,
    receiveToken.chain,
    form,
    t,
    receiveToken.collateralTokenIndex,
  ]);

  return handleCollectHyperliquidBalance;
}
