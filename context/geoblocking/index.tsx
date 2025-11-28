import { createContext, useContext, useState, useEffect } from 'react';
import { useIpVerification } from '@/hooks/useIpVerification';
export const GeoBlockingContext = createContext<{
  geoBlocked: boolean;
  setGeoBlocked: (geoBlocked: boolean) => void;
}>({
  geoBlocked: false,
  setGeoBlocked: () => {},
});

export const GeoBlockingProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [geoBlocked, setGeoBlocked] = useState(false);
  const { blocked } = useIpVerification(); //remove geo blocking
  useEffect(() => {
    setGeoBlocked(blocked);
  }, [blocked]);
  return (
    <GeoBlockingContext.Provider value={{ geoBlocked, setGeoBlocked }}>
      {children}
    </GeoBlockingContext.Provider>
  );
};

export const useGeoBlocking = () => {
  return useContext(GeoBlockingContext);
};
