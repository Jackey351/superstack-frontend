import { useContext } from 'react';
import { WaitlistContext } from '@/context/waitlist';

export function useWaitlist() {
  const waitlist = useContext(WaitlistContext);

  return waitlist;
}
