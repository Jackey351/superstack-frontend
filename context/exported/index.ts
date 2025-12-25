import { useActiveWallet } from '@/context/wallet';
import { atom, useAtom } from 'jotai';
import { useEffect } from 'react';

export const isExportedAtom = atom<boolean>(false);
export const useIsExported = () => useAtom(isExportedAtom);

export const useExported = () => {
  const { walletInfo } = useActiveWallet();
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
