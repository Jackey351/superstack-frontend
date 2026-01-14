import { atom, useAtom } from 'jotai';

export enum SwapStatus {
  IDLE = 'idle',
  SWAPPING = 'swapping',
  COMPLETED = 'completed',
  ERROR = 'error',
}

export interface SwapStatusInfo {
  status: SwapStatus;
  message?: string;
  amount?: string;
  payToken?: string;
  receiveToken?: string;
  targetAccountName?: string;
}

export const swapStatusAtom = atom<SwapStatusInfo>({
  status: SwapStatus.IDLE,
  message: '',
  amount: '',
  payToken: '',
  receiveToken: '',
  targetAccountName: '',
});

export const useSwapStatus = () => useAtom(swapStatusAtom);
