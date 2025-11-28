import React, { FC, ReactNode } from 'react';
import { SwapModalProvider } from './context';
import SwapModalContent from './Content';

const SwapModal: FC<{ trigger: ReactNode }> = ({ trigger }) => {
  return (
    <SwapModalProvider>
      <SwapModalContent trigger={trigger} />
    </SwapModalProvider>
  );
};

export default SwapModal;
