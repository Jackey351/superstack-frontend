import React, { FC, useCallback, useState } from 'react';
import { Button } from '../ui/button';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useActiveWallet } from '@/context/wallet';
import { AccountMode } from 'superstack-wallet-sdk';

const SubmitButton: FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const t = useTranslations();
  const [isLoading, setIsLoading] = useState(false);
  const {
    placeMarketOrder,
    isLongOrder,
    tradeAction,
    tradingToken,
    orderType,
  } = useOrderService();
  const { wallet } = useActiveWallet();
  const isUnifiedMode = wallet?.accountMode === AccountMode.Unified;

  const handleSubmit = useCallback(async () => {
    try {
      setIsLoading(true);
      await placeMarketOrder();
      onClose();
      toast.success(t('Reverse position order placed successfully'));
    } catch (error) {
      console.error(error);
      toast.error(String(error));
    } finally {
      setIsLoading(false);
    }
  }, [placeMarketOrder, onClose, t]);

  let buttonText = isLongOrder ? t('Long') : t('Short');
  if (
    isUnifiedMode &&
    !tradingToken.availableUnifiedModeOrderTypes[tradeAction.intent].includes(
      orderType,
    )
  ) {
    buttonText = t('order_type_unavailable_in_unified_mode');
  }
  const buttonVariant = isLongOrder ? 'green' : 'red';

  return (
    <Button
      onClick={handleSubmit}
      disabled={
        isLoading ||
        (isUnifiedMode &&
          !tradingToken.availableUnifiedModeOrderTypes[
            tradeAction.intent
          ].includes(orderType))
      }
      variant={buttonVariant}
      className="h-10 w-full rounded-full py-0 text-base font-medium text-black"
    >
      {isLoading && <Loader2 className="size-4 animate-spin" />}
      {buttonText}
    </Button>
  );
};

export default SubmitButton;
