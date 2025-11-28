import { useContext } from 'react';
import { CardDepositContext } from '@/context/cardDeposit';

export function useCardDeposit() {
  const cardDepositContext = useContext(CardDepositContext);

  return cardDepositContext;
}
