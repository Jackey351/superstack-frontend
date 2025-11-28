import { VaultContext } from '@/context/vault';
import { useContext } from 'react';

export function useVault() {
  const values = useContext(VaultContext);
  return values;
}
