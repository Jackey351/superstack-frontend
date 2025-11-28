import { ChainType } from '../store';
export interface DepositFromOutside {
  sourceNetwork: ChainType;
  sourceAddress: string; // receive token address
  targetNetwork: ChainType;
  targetAddress: string; // bridge target address
  tokenAddress: string;
  amount?: string;
  timestamp: number;
}

// Interface for storing initial balances
export interface InitialBalance {
  subscriptionKey: string;
  balance: string;
  timestamp: number;
}
