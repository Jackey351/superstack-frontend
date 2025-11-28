import { useContext } from 'react';
import { ActiveWalletContext } from '../context';

export function useAccountTokenList() {
  const { tokenList } = useContext(ActiveWalletContext);

  return {
    tokenList,
  };
}
