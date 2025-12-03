import { createContext, FC, useContext, useState, SetStateAction } from 'react';

export const HeaderContext = createContext<{
  watchlistOpen: boolean;
  setWatchlistOpen: (open: SetStateAction<boolean>) => void;
}>({
  watchlistOpen: false,
  setWatchlistOpen: () => {},
});

export const HeaderProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [watchlistOpen, setWatchlistOpen] = useState(false);
  return (
    <HeaderContext.Provider value={{ watchlistOpen, setWatchlistOpen }}>
      {children}
    </HeaderContext.Provider>
  );
};

export const useHeaderContext = () => {
  const context = useContext(HeaderContext);
  if (!context) {
    throw new Error('useHeader must be used within a HeaderProvider');
  }
  return context;
};
