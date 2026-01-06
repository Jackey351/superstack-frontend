import { atom, useAtomValue } from 'jotai';
import { spotImgsAtom } from './useHyperliquidSpotData';
import { perpsImgsAtom } from './useQueryPerpsData';

export const tokenImageAtom = atom((get) => {
  const spotImgs = get(spotImgsAtom);
  const perpsImgs = get(perpsImgsAtom);
  return {
    ...perpsImgs,
    ...spotImgs,
  };
});

export const useTokenImage = () => useAtomValue(tokenImageAtom);

export const usePerpsImage = () => useAtomValue(perpsImgsAtom);

export const useSpotImage = () => useAtomValue(spotImgsAtom);
