'use client';

import { createContext, FC, useContext, useState, SetStateAction } from 'react';

export const TrackerContext = createContext<{
  trackerOpen: boolean;
  setTrackerOpen: (open: SetStateAction<boolean>) => void;
}>({
  trackerOpen: false,
  setTrackerOpen: () => {},
});

export const TrackerProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [trackerOpen, setTrackerOpen] = useState(false);
  return (
    <TrackerContext.Provider value={{ trackerOpen, setTrackerOpen }}>
      {children}
    </TrackerContext.Provider>
  );
};

export const useTrackerContext = () => {
  const context = useContext(TrackerContext);
  if (!context) {
    throw new Error('useTrackerContext must be used within a TrackerProvider');
  }
  return context;
};
