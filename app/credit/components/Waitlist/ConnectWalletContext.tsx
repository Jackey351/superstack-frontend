import { createContext, FC, useCallback, useContext, useState } from 'react';

export const ConnectWalletContext = createContext<{
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  handleClose: () => void;
}>({
  isOpen: false,
  setIsOpen: () => {},
  handleClose: () => {},
});

export const ConnectWalletProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ConnectWalletContext.Provider
      value={{
        isOpen,
        setIsOpen,
        handleClose,
      }}
    >
      {children}
    </ConnectWalletContext.Provider>
  );
};

export const useConnectWalletContext = () => {
  return useContext(ConnectWalletContext);
};
