import { createContext, FC, useContext, useState } from 'react';

export const EditTPSLContext = createContext<{
  alreadyHasTPOrder: boolean;
  alreadyHasSLOrder: boolean;
  setAlreadyHasTPOrder: (show: boolean) => void;
  setAlreadyHasSLOrder: (show: boolean) => void;
  isPositionTPSL: boolean;
}>({
  alreadyHasTPOrder: false,
  alreadyHasSLOrder: false,
  setAlreadyHasTPOrder: () => {},
  setAlreadyHasSLOrder: () => {},
  isPositionTPSL: true,
});

export const EditTPSLProvider: FC<{
  children: React.ReactNode;
  isPositionTPSL: boolean;
}> = ({ children, isPositionTPSL }) => {
  const [alreadyHasTPOrder, setAlreadyHasTPOrder] = useState(false);
  const [alreadyHasSLOrder, setAlreadyHasSLOrder] = useState(false);

  return (
    <EditTPSLContext.Provider
      value={{
        alreadyHasTPOrder,
        alreadyHasSLOrder,
        setAlreadyHasTPOrder,
        setAlreadyHasSLOrder,
        isPositionTPSL,
      }}
    >
      {children}
    </EditTPSLContext.Provider>
  );
};

export const useEditTPSLContext = () => {
  return useContext(EditTPSLContext);
};
