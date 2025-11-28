import { createContext, FC, useCallback, useContext, useState } from 'react';

export const CreateAPIContext = createContext<{
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  handleClose: () => void;
}>({ isOpen: false, setIsOpen: () => {}, handleClose: () => {} });

export const CreateAPIProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <CreateAPIContext.Provider
      value={{
        isOpen,
        setIsOpen,
        handleClose,
      }}
    >
      {children}
    </CreateAPIContext.Provider>
  );
};

export const useCreateAPIContext = () => {
  return useContext(CreateAPIContext);
};
