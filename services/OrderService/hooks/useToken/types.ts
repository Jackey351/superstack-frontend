import { BaseToken, TokenChain } from '../../types';

export interface HyperPerpsTokenParams {
  symbol: string;
  chain: TokenChain.HyperPerps;
}
export interface HyperCoreTokenParams {
  pairName?: string;
  chain: TokenChain.HyperCore;
  universeName?: string;
}
export interface SolanaTokenParams {
  chain: TokenChain.Solana;
  decimals: number;
  imageUrl: string;
  symbol: string;
  tokenMint: string;
  marketCapUsd: number;
  priceUsd: number;
  balanceInNative: number;
  sellInitialsInNative: string;
  dex: string;
}
export interface HyperEVMTokenParams {
  chain: TokenChain.HyperEVM;
  decimals: number;
  imageUrl: string;
  symbol: string;
  address: string;
  marketCapUsd: number;
  priceUsd: number;
  balanceInNative: number;
  sellInitialsInNative: string;
}
export interface BaseTokenParams {
  baseToken: BaseToken;
}
export interface LighterPerpsTokenParams {
  symbol: string;
  chain: TokenChain.LighterPerps;
}

export type TradingTokenParams =
  | HyperPerpsTokenParams
  | HyperCoreTokenParams
  | SolanaTokenParams
  | HyperEVMTokenParams
  | LighterPerpsTokenParams;
export type TokenParams = TradingTokenParams | BaseTokenParams;
