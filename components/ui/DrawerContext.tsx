import React, { createContext, useContext, useRef } from 'react';

type DrawerContextType = {
  drawerRef: React.RefObject<HTMLDivElement | null>;
};

const DrawerContext = createContext<DrawerContextType>({
  drawerRef: { current: null },
});

export const useDrawerContext = () => useContext(DrawerContext);

export const DrawerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  return (
    <DrawerContext.Provider value={{ drawerRef }}>
      <div ref={drawerRef} className="h-full w-full">
        {children}
      </div>
    </DrawerContext.Provider>
  );
};
