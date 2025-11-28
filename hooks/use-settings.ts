import { useContext } from 'react';
import { SettingsContext } from '@/context/settings';

export function useSettings() {
  const settings = useContext(SettingsContext);

  return settings;
}
