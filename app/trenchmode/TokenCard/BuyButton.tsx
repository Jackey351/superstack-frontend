import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import React, { FC, MouseEvent, useCallback, useState } from 'react';
import BoltIcon from '@/public/bolt.svg';
// import BombIcon from '@/public/bomb.svg';
// import { useSettings } from '@/hooks/use-settings';
// import { useBalance } from '@/hooks/use-balance';
// import { cn } from '@/lib/utils';

const BuyButton: FC<{
  coinMint: string;
}> = ({}) => {
  // const { quickTradeSettings, spotSettings } = useSettings();
  const [loading, setLoading] = useState({ buy: false, sell: false });
  // const { solBalance } = useBalance();

  const handleBuy = useCallback((e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading((prev) => ({ ...prev, buy: true }));
    // handleMarketTrade({
    //   pay: {
    //     amountInNativeDecimals: BigNumber(quickTradeSettings.buy)
    //       .times(LAMPORTS_PER_SOL)
    //       .toFixed(0),
    //     mintAddress: SOLANA_MINT,
    //     balanceInNativeDecimals: BigNumber(solBalance)
    //       .times(LAMPORTS_PER_SOL)
    //       .toFixed(0),
    //   },
    //   receive: {
    //     mintAddress: coinMint,
    //   },
    //   preset: spotSettings[spotSettings.currentPreset].fields.Buy,
    // }).finally(() => {
    //   setLoading((prev) => ({ ...prev, buy: false }));
    // });
  }, []);

  // const handleSell = useCallback(
  //   (e: MouseEvent) => {
  //     e.preventDefault();
  //     e.stopPropagation();
  //     setLoading((prev) => ({ ...prev, sell: true }));
  //     handleMarketTrade({
  //       coinMint,
  //       buyType: 'Sell',
  //       makingAmountPercent: sellAmount,
  //     }).finally(() => {
  //       setLoading((prev) => ({ ...prev, sell: false }));
  //     });
  //   },
  //   [handleMarketTrade, sellAmount, coinMint]
  // );

  return (
    <div
      className="mb-1 flex justify-end gap-2 whitespace-nowrap"
      onClick={(e) => e.stopPropagation()}
    >
      <Button
        variant="blue"
        className="h-10 w-10 rounded-md md:w-15"
        onClick={handleBuy}
      >
        {loading.buy ? (
          <Loader2 className="text-blue size-5 animate-spin" />
        ) : (
          <BoltIcon className="text-blue size-5" />
        )}
      </Button>
      {/* <Button
        variant="secondary"
        className={cn(
          "size-8 py-0 px-2! gap-1 rounded-md group/sell-btn"
        )}
        onClick={handleSell}
      >
        {loading.sell ? (
          <Loader2 className="size-4 animate-spin text-red-100" />
        ) : (
          <BombIcon className="size-4 text-slate-400 group-hover/sell-btn:text-red-100 transition-colors duration-200" />
        )}
      </Button> */}
    </div>
  );
};

export default BuyButton;
