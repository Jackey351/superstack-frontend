import { useWallet } from 'superstack-wallet-sdk';
import { atom, useAtom } from 'jotai';
import { useEffect } from 'react';

export const isExportedAtom = atom<boolean>(false);
export const useIsExported = () => useAtom(isExportedAtom);

export const useExported = () => {
  const { walletInfo } = useWallet();
  const [isExported, setIsExported] = useIsExported();
  useEffect(() => {
    if (walletInfo) {
      setIsExported(walletInfo.is_exported);
    }
  }, [setIsExported, walletInfo]);
  return {
    isExported,
    setIsExported,
  };
};
