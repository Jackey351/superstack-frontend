import React from 'react';
import SwapContent from './SwapContent';
import { useSwapContext } from '../context';

const Swap = () => {
  const { selectedPayToken, selectedReceiveToken } = useSwapContext();

  if (!selectedPayToken || !selectedReceiveToken) {
    return null;
  }

  return <SwapContent />;
};

export default Swap;
