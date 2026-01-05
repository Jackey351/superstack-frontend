import { createContext, FC, useContext, useEffect, useState } from 'react';

export const BindAccountContext = createContext<{
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isEmailVerify: boolean;
  setIsEmailVerify: React.Dispatch<React.SetStateAction<boolean>>;
  isPhoneVerify: boolean;
  setIsPhoneVerify: React.Dispatch<React.SetStateAction<boolean>>;
}>({
  isOpen: false,
  setIsOpen: () => {},
  isEmailVerify: false,
  setIsEmailVerify: () => {},
  isPhoneVerify: false,
  setIsPhoneVerify: () => {},
});

export const BindAccountProvider: FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEmailVerify, setIsEmailVerify] = useState(false);
  const [isPhoneVerify, setIsPhoneVerify] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsEmailVerify(false);
      setIsPhoneVerify(false);
    }
  }, [isOpen]);

  return (
    <BindAccountContext.Provider
      value={{
        isOpen,
        setIsOpen,
        isEmailVerify,
        setIsEmailVerify,
        isPhoneVerify,
        setIsPhoneVerify,
      }}
    >
      {children}
    </BindAccountContext.Provider>
  );
};

export const useBindAccountContext = () => {
  return useContext(BindAccountContext);
};
