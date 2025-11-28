import { useAtomValue } from 'jotai';
import { isWalletReadyAtom } from '.';

export const useIsWalletReady = () => {
  const isWalletReady = useAtomValue(isWalletReadyAtom);

  return isWalletReady;
};
