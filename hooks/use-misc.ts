import { MiscContext } from '@/context/misc';
import { useContext } from 'react';

export function useMisc() {
  const misc = useContext(MiscContext);

  return misc;
}
