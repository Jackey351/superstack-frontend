import { useContext } from 'react';
import { PerpsContext } from '.';

export const usePerpsTokenInfo = () => {
  const { universe, assetCtxs } = useContext(PerpsContext);

  return { assetCtxs, universe };
};
