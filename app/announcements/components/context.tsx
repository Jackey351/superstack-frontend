import { createContext, FC, useCallback, useContext, useState } from 'react';

export type Announcement = {
  title: string;
  body: string;
  buttons?: { title: string; link: string }[];
  created_at_millis: number;
};

export const AnnouncementsContext = createContext<{
  isOpen: boolean;
  announcement: Announcement;
  setIsOpen: (isOpen: boolean) => void;
  handleClose: () => void;
  setAnnouncement: (announcement: Announcement) => void;
}>({
  isOpen: false,
  announcement: { title: '', body: '', created_at_millis: 0 },
  setIsOpen: () => {},
  handleClose: () => {},
  setAnnouncement: () => {},
});

export const AnnouncementsProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [announcement, setAnnouncement] = useState({
    title: '',
    body: '',
    created_at_millis: 0,
  });

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <AnnouncementsContext.Provider
      value={{
        isOpen,
        announcement,
        setIsOpen,
        handleClose,
        setAnnouncement,
      }}
    >
      {children}
    </AnnouncementsContext.Provider>
  );
};

export const useAnnouncementsContext = () => {
  return useContext(AnnouncementsContext);
};
