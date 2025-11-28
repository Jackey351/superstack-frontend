import { createContext, FC, useContext } from 'react';
import { AccountToken, useAccountTokenList } from './useAccountTokenList';
import { useSetCrossMarginData } from './useSetCrossMarginData';

export const ActiveWalletContext = createContext<{
  tokenList: AccountToken[];
  drawerAnimationEnded: boolean;
}>({
  tokenList: [],
  drawerAnimationEnded: false,
});

export const ActiveWalletProvider: FC<{
  children: React.ReactNode;
  drawerAnimationEnded: boolean;
}> = ({ children, drawerAnimationEnded }) => {
  const { tokenList } = useAccountTokenList();
  useSetCrossMarginData();

  return (
    <ActiveWalletContext.Provider value={{ tokenList, drawerAnimationEnded }}>
      {children}
    </ActiveWalletContext.Provider>
  );
};

export const useActiveWalletContext = () => {
  return useContext(ActiveWalletContext);
};
