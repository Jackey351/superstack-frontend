import { useContext } from 'react';
import { PerpsContext } from './index';

export const useSelectedMarket = () => {
  const { selectedMarket, handleSelectMarket } = useContext(PerpsContext);

  return { selectedMarket, handleSelectMarket };
};
