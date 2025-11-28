import { Button } from '@/components/ui/button';
import { useWalletConnectContext } from '@/components/WalletConnect/context';
import { useSettings } from '@/hooks/use-settings';
import { isValidNumber } from '@/lib/isValidNumber';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useActiveWallet } from '@/context/wallet';
import { Loader2 } from 'lucide-react';
import numbro from 'numbro';
import React, { FC, useCallback, useState } from 'react';
import { toast } from 'sonner';

const QuickTradeButton: FC = () => {
  const [tradeLoading, setTradeLoading] = useState(false);
  const { calculator, placeMarketOrder } = useOrderService();
  const { quickTradeSettings } = useSettings();
  const { setIsOpen } = useWalletConnectContext();
  const { wallet } = useActiveWallet();

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      if (!wallet?.solanaAddress) {
        setIsOpen(true);
        return;
      }
      calculator.handlePayAmountInUSDChange({
        value: quickTradeSettings.buy,
      });
      setTradeLoading(true);
      placeMarketOrder()
        .catch((err) => {
          toast.error(err.message);
        })
        .finally(() => {
          setTradeLoading(false);
        });
    },
    [
      calculator,
      placeMarketOrder,
      quickTradeSettings.buy,
      setIsOpen,
      wallet?.solanaAddress,
    ],
  );

  return (
    <Button
      variant="blue"
      className="hover:border-white-200 h-7 min-w-15 rounded-md font-medium hover:border md:h-9"
      onClick={handleClick}
    >
      {tradeLoading ? (
        <Loader2 className="text-blue size-5 animate-spin" />
      ) : isValidNumber(quickTradeSettings.buy) ? (
        `$${numbro(quickTradeSettings.buy).format({
          thousandSeparated: true,
          trimMantissa: true,
        })}`
      ) : (
        '$100'
      )}
    </Button>
  );
};

export default QuickTradeButton;
