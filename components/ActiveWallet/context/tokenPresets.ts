import {
  HYPE_DECIMALS,
  HYPE_MINT,
  HYPERLIQUID_SPOT_USDC_MINT,
  HYPERLIQUID_USDC_MINT,
  SOL_DECIMALS,
  SOLANA_MINT,
  SOLANA_USDC_MINT,
  USD_DECIMALS,
} from '@/constants';
import HypeIcon from '@/public/hyperliquid.webp';
import SOLIcon from '@/public/sol_black_bg.webp';
import USDCIcon from '@/public/usdc.png';
import { ReactNode } from 'react';
import { ChainType } from '@/components/DepositModal/store';

export interface AccountToken {
  id: string;
  address: string;
  universeName?: string;
  displaySymbol?: string;
  name: string;
  symbol: string;
  decimals: number;
  displayAmount: string;
  amountUSD: string;
  imageUrl?: string;
  image?: ReactNode;
  amount: string;
  usdPrice: number;
  chain: AccountTokenChain | ChainType;
  withdrawable?: string;
  displayWithdrawableAmount?: string;
  pairName?: string;
  isLighterPerpsUSDC?: boolean;
  isHyperPerpsUSDC: boolean;
  isHyperSpotUSDC: boolean;
  isSolanaUSDC: boolean;
  isSOL: boolean;
  isHYPE: boolean;
  tokenId?: string;
  hypercoreAddress?: string;
  tokenAddress?: string;
  systemAddress?: string;
  protocolAddress?: string;
}

export enum AccountTokenChain {
  SOLANA = 'solana',
  HYPERCORE = 'hypercore',
  HYPEREVM = 'hyperevm',
  ETHEREUM = 'ethereum',
  ARBITRUM = 'arbitrum',
  BASE = 'base',
  BSC = 'bsc',
  LIGHTER = 'lighter',
}

export const SOL_TOKEN = {
  id: 'sol',
  address: SOLANA_MINT,
  name: 'SOL',
  symbol: 'SOL',
  decimals: SOL_DECIMALS,
  displayAmount: '0',
  amountUSD: '0',
  imageUrl: SOLIcon.src,
  amount: '0',
  usdPrice: 0,
  chain: AccountTokenChain.SOLANA,
  isHyperPerpsUSDC: false,
  isHyperSpotUSDC: false,
  isSolanaUSDC: false,
  isSOL: true,
  isHYPE: false,
};

export const SOL_USDC_TOKEN = {
  id: 'solana-usdc',
  address: SOLANA_USDC_MINT,
  name: 'USDC',
  symbol: 'USDC',
  chain: AccountTokenChain.SOLANA,
  decimals: USD_DECIMALS,
  displayAmount: '0',
  amountUSD: '0',
  amount: '0',
  usdPrice: 1,
  imageUrl: USDCIcon.src,
  isHyperPerpsUSDC: false,
  isHyperSpotUSDC: false,
  isSolanaUSDC: true,
  isSOL: false,
  isHYPE: false,
};

export const HYPER_PERPS_USDC = {
  id: 'hyper-perps-usdc',
  address: HYPERLIQUID_USDC_MINT,
  name: 'USDC (Perps)',
  symbol: 'USDC',
  chain: AccountTokenChain.HYPERCORE,
  decimals: USD_DECIMALS,
  displayAmount: '0',
  amountUSD: '0',
  amount: '0',
  usdPrice: 1,
  imageUrl: USDCIcon.src,
  isHyperPerpsUSDC: true,
  isHyperSpotUSDC: false,
  isSolanaUSDC: false,
  isSOL: false,
  isHYPE: false,
};

export const HYPER_SPOT_USDC = {
  id: 'hyper-spot-usdc',
  address: HYPERLIQUID_SPOT_USDC_MINT,
  name: 'USDC (Spot)',
  symbol: 'USDC',
  chain: AccountTokenChain.HYPERCORE,
  decimals: USD_DECIMALS,
  displayAmount: '0',
  amountUSD: '0',
  amount: '0',
  usdPrice: 1,
  imageUrl: USDCIcon.src,
  isHyperPerpsUSDC: false,
  isHyperSpotUSDC: true,
  isSolanaUSDC: false,
  isSOL: false,
  isHYPE: false,
};

export const LIGHTER_PERPS_USDC = {
  id: 'lighter-perps-usdc',
  address: '',
  name: 'USDC (Perps)',
  symbol: 'USDC',
  chain: AccountTokenChain.LIGHTER,
  decimals: USD_DECIMALS,
  displayAmount: '0',
  amountUSD: '0',
  amount: '0',
  usdPrice: 1,
  imageUrl: USDCIcon.src,
  isLighterPerpsUSDC: true,
  isHyperPerpsUSDC: false,
  isHyperSpotUSDC: false,
  isSolanaUSDC: false,
  isSOL: false,
  isHYPE: false,
};

export const HYPE_TOKEN = {
  id: 'hype',
  address: HYPE_MINT,
  name: 'HYPE',
  symbol: 'HYPE',
  chain: AccountTokenChain.HYPERCORE,
  decimals: HYPE_DECIMALS,
  displayAmount: '0',
  amountUSD: '0',
  amount: '0',
  usdPrice: 1,
  imageUrl: HypeIcon.src,
  isHyperPerpsUSDC: false,
  isHyperSpotUSDC: false,
  isSolanaUSDC: false,
  isSOL: false,
  isHYPE: true,
};

export const hyperEVMTokenAddressMap = {
  FART: {
    hypercoreAddress: '0x7650808198966e4285687d3deb556ccc',
    tokenAddress: '0x3B4575E689DEd21CAAD31d64C4df1f10F3B2CedF',
    systemAddress: '0x200000000000000000000000000000000000010D',
  },
  USDT0: {
    hypercoreAddress: '0x25faedc3f054130dbb4e4203aca63567',
    tokenAddress: '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb',
    systemAddress: '0x200000000000000000000000000000000000010C',
  },
  PUMP: {
    hypercoreAddress: '0x544e60f98a36d7b22c0fb5824b84f795',
    tokenAddress: '0x27ec642013bcb3d80ca3706599d3cda04f6f4452',
    systemAddress: '0x200000000000000000000000000000000000012B',
  },
  PURR: {
    hypercoreAddress: '0xc1fb593aeffbeb02f85e0308e9956a90',
    tokenAddress: '0x9b498C3c8A0b8CD8BA1D9851d40D186F1872b44E',
    systemAddress: '0x2000000000000000000000000000000000000001',
  },
  USDC: {
    hypercoreAddress: '0x6d1e7cde53ba9467b783cb7c530ce054',
    tokenAddress: '0xb88339cb7199b77e23db6e890353e22632ba630f',
    protocolAddress: '0x6B9E773128f453f5c2C60935Ee2DE2CBc5390A24', // deposit
    systemAddress: '0x2000000000000000000000000000000000000000', // withdraw
  },
  HYPE: {
    hypercoreAddress: '0x0d01dc56dcaaca66ad901c959b4011ec',
    tokenAddress: undefined,
    systemAddress: '0x2222222222222222222222222222222222222222',
  },
};
