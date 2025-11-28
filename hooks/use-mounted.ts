import { useState } from 'react';
import { useMount } from 'react-use';

/**
 * Hook that returns true only after the component has mounted on the client side.
 * Uses react-use's useMount hook for better performance and reliability.
 *
 * @returns boolean - true if component has mounted on client side
 */
export const useMounted = () => {
  const [mounted, setMounted] = useState(false);

  useMount(() => {
    setMounted(true);
  });

  return mounted;
};
