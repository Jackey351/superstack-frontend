import { useContext } from 'react';
import { BalanceContext } from '@/context/balance';

export function useCoinPrice() {
  const { solToUsdc, hypeToUsdc, hypeWeiDecimals } = useContext(BalanceContext);

  return {
    solToUsdc,
    hypeToUsdc,
    hypeWeiDecimals,
  };
}
