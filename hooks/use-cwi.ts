import { useContext } from 'react';
import { CWIContext } from '@/context/cwi';

export function useCWI() {
  const cwi = useContext(CWIContext);

  return cwi;
}
