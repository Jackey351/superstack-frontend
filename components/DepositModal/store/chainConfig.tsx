import SolIcon from '@/components/SolIcon';
import { SOLANA_MINT, SOLANA_USDC_MINT } from '@/constants';
import { truthy } from '@/lib/utils';
import IconArbitrum from '@/public/icon-arbitrum.svg';
import IconBase from '@/public/icon-base.svg';
import IconAvalanche from '@/public/icon-avalanche.svg';
// import IconBSC from '@/public/icon-bsc.svg';
import IconBitcoin from '@/public/icon-bitcoin.svg';
import IconEthereum from '@/public/icon-ethereum.svg';
import HyperliquidIcon from '../../HyperliquidIcon';
import type { ReactNode } from 'react';
import {
  getEvmUsdcContractAddress,
  // getEvmUsdeContractAddress,
} from '../use-deposit/utils';
import { hyperEVMTokenAddressMap } from '@/components/ActiveWallet/context/tokenPresets';
import { NetworkV2 } from './store';

export enum ChainType {
  SOLANA = 'solana',
  HYPERCORE = 'hypercore',
  BITCOIN = 'bitcoin',
  HYPERCORE_SPOT = 'hypercore_spot',
  HYPEREVM = 'hyperevm',
  ETHEREUM = 'ethereum',
  ARBITRUM = 'arbitrum',
  AVALANCHE = 'avalanche',
  BASE = 'base',
  BSC = 'bsc',
  LIGHTER = 'lighter',
}

export type TokenType = 'hyperunit' | 'hypercore' | 'layerzero' | 'hyperevm';

export interface BaseTokenOption {
  id: string;
  symbol: string;
  type: TokenType;
  name?: string;
  imageUrl?: string;
}

export interface HyperunitTokenOption extends BaseTokenOption {
  type: 'hyperunit';
  assetAddr: string;
  depositFeeKey?: string;
  depositEtaKey?: string;
  estimatedMinutes?: number;
  minDeposit?: number;
  address?: string;
}

export interface HypercoreTokenOption extends BaseTokenOption {
  type: 'hypercore';
  address?: string;
}

export interface HyperEVMTokenOption extends BaseTokenOption {
  type: 'hyperevm';
  address?: string;
}

export interface LayerzeroTokenOption extends BaseTokenOption {
  type: 'layerzero';
  address?: string;
  depositEtaString?: string;
}

export type TokenOption =
  | HyperunitTokenOption
  | HypercoreTokenOption
  | HyperEVMTokenOption
  | LayerzeroTokenOption;

export interface ChainOption {
  id: ChainType;
  name: string;
  icon: ReactNode;
  tokenList: TokenOption[];
}

export const TokenInfoList = [
  {
    name: 'Bitcoin',
    symbol: 'BTC',
    imageUrl: 'https://static.superstack.xyz/files/spot-images/UBTC.jpeg',
  },
  {
    name: 'USD Coin',
    symbol: 'USDC',
    imageUrl:
      'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/logo.png',
    ...hyperEVMTokenAddressMap['USDC'],
  },
  {
    name: 'Ethereum',
    symbol: 'ETH',
    imageUrl: 'https://static.superstack.xyz/files/spot-images/UETH.jpeg',
  },

  {
    name: 'Solana',
    symbol: 'SOL',
    imageUrl: 'https://static.superstack.xyz/files/spot-images/USOL.jpeg',
  },
  {
    name: 'USDe',
    symbol: 'USDE',
    imageUrl: 'https://static.superstack.xyz/files/spot-images/USDE.png',
  },
  {
    name: 'USDT0',
    symbol: 'USDT0',
    imageUrl: 'https://static.superstack.xyz/files/spot-images/USDT0.png',
    ...hyperEVMTokenAddressMap['USDT0'],
  },
  // {
  //   name: 'HPENGU',
  //   symbol: 'HPENGU',
  //   imageUrl: 'https://static.superstack.xyz/files/spot-images/HPENGU.png',
  // },
  // {
  //   name: 'Bonk',
  //   symbol: 'BONK',
  //   imageUrl: 'https://static.superstack.xyz/files/spot-images/UBONK.png',
  // },
  {
    name: 'Fartcoin',
    symbol: 'FART',
    imageUrl: 'https://static.superstack.xyz/files/spot-images/UFART.jpeg',
    ...hyperEVMTokenAddressMap['FART'],
  },
  {
    name: 'Pump Fun',
    symbol: 'PUMP',
    imageUrl: 'https://static.superstack.xyz/files/spot-images/UPUMP.jpeg',
    ...hyperEVMTokenAddressMap['PUMP'],
  },
  // {
  //   name: 'SPX6900',
  //   symbol: 'SPX6900',
  //   imageUrl: 'https://static.superstack.xyz/files/spot-images/UUUSPX.png',
  // },
  // {
  //   name: 'JEFF',
  //   symbol: 'JEFF',
  //   imageUrl: 'https://static.superstack.xyz/files/spot-images/JEFF.png',
  // },
  {
    name: 'PURR',
    symbol: 'PURR',
    imageUrl: 'https://static.superstack.xyz/files/spot-images/PURR.png',
    ...hyperEVMTokenAddressMap['PURR'],
  },
  {
    name: 'HYPE',
    symbol: 'HYPE',
    imageUrl: 'https://static.superstack.xyz/files/spot-images/HYPE.png',
    ...hyperEVMTokenAddressMap['HYPE'],
  },
];

export const FromChainOptions = (
  [
    {
      id: ChainType.ARBITRUM,
      name: 'Arbitrum',
      icon: <IconArbitrum className="size-4" />,
      tokenList: [
        {
          id: 'arbitrum-usdc',
          symbol: 'USDC',
          type: 'hypercore' as const,
          address: getEvmUsdcContractAddress(ChainType.ARBITRUM),
        },
        // {
        //   id: 'arbitrum-usde',
        //   symbol: 'USDE',
        //   type: 'layerzero',
        //   depositEtaString: '40s',
        //   address: getEvmUsdeContractAddress(ChainType.ARBITRUM),
        // },
      ],
    },
    {
      id: ChainType.BITCOIN,
      name: 'Bitcoin',
      icon: <IconBitcoin className="size-4" />,
      tokenList: [
        {
          id: 'bitcoin-btc',
          symbol: 'BTC',
          type: 'hyperunit' as const,
          assetAddr: 'btc',
          depositFeeKey: 'bitcoin-depositFee',
          depositEtaKey: 'bitcoin-depositEta',
          minDeposit: 0.002,
        },
      ],
    },
    {
      id: ChainType.SOLANA,
      name: 'Solana',
      icon: <SolIcon className="size-4" />,
      tokenList: [
        // {
        //   id: 'solana-usdc',
        //   symbol: 'USDC',
        //   type: 'hypercore' as const,
        //   address: SOLANA_USDC_MINT,
        // },
        {
          id: 'solana-sol',
          symbol: 'SOL',
          type: 'hyperunit' as const,
          assetAddr: 'sol',
          depositFeeKey: 'solana-depositFee',
          depositEtaKey: 'solana-depositEta',
          estimatedMinutes: 1,
          minDeposit: 0.2,
          address: SOLANA_MINT,
        },
        {
          id: 'solana-fart',
          symbol: 'FART',
          type: 'hyperunit' as const,
          assetAddr: 'fart',
          depositFeeKey: 'spl-depositFee',
          depositEtaKey: 'spl-depositEta',
          estimatedMinutes: 1,
          minDeposit: 20,
        },
        {
          id: 'solana-pump',
          symbol: 'PUMP',
          type: 'hyperunit' as const,
          assetAddr: 'pump',
          depositFeeKey: 'spl-depositFee',
          depositEtaKey: 'spl-depositEta',
          minDeposit: 8000,
        },
        {
          id: 'solana-bonk',
          symbol: 'BONK',
          type: 'hyperunit' as const,
          assetAddr: 'bonk',
          depositFeeKey: 'spl-depositFee',
          depositEtaKey: 'spl-depositEta',
          minDeposit: 1000000,
        },
        {
          id: 'solana-spx6900',
          symbol: 'SPX6900',
          assetAddr: 'spxs',
          type: 'hyperunit' as const,
          depositFeeKey: 'spl-depositFee',
          depositEtaKey: 'spl-depositEta',
          minDeposit: 20,
        },
      ],
    },
    {
      id: ChainType.HYPERCORE,
      name: 'HyperCore',
      icon: <HyperliquidIcon className="size-4" />,
      tokenList: [
        {
          id: 'hypercore-usdc',
          symbol: 'USDC',
          type: 'hypercore' as const,
        },
      ],
    },
    {
      id: ChainType.HYPEREVM,
      name: 'HyperEVM',
      icon: <HyperliquidIcon className="size-4" />,
      tokenList: [
        {
          id: 'hyperevm-hype',
          symbol: 'HYPE',
          type: 'hyperevm' as const,
        },
        {
          id: 'hyperevm-usdt0',
          symbol: 'USDT0',
          type: 'hyperevm' as const,
          // address: hyperEVMTokenAddressMap['USDT0'].address,
        },
        // {
        //   id: 'hyperevm-hpengu',
        //   symbol: 'HPENGU',
        //   type: 'hyperevm' as const,
        // },
        // {
        //   id: 'hyperevm-bonk',
        //   symbol: 'BONK',
        //   type: 'hyperevm' as const,
        // },
        {
          id: 'hyperevm-fart',
          symbol: 'FART',
          type: 'hyperevm' as const,
          // address: hyperEVMTokenAddressMap['FART'].address,
        },
        {
          id: 'hyperevm-PUMP',
          symbol: 'PUMP',
          type: 'hyperevm' as const,
          // address: hyperEVMTokenAddressMap['PUMP'].address,
        },
        // {
        //   id: 'hyperevm-spx6900',
        //   symbol: 'SPX6900',
        //   type: 'hyperevm' as const,
        // },
        // {
        //   id: 'hyperevm-jeff',
        //   symbol: 'JEFF',
        //   type: 'hyperevm' as const,
        // },
        {
          id: 'hyperevm-purr',
          symbol: 'PURR',
          type: 'hyperevm' as const,
          // address: hyperEVMTokenAddressMap['PURR'].address,
        },
        {
          id: 'hyperevm-usdc',
          symbol: 'USDC',
          type: 'hyperevm' as const,
          // address: hyperEVMTokenAddressMap['PURR'].address,
        },
      ],
    },
    {
      id: ChainType.ETHEREUM,
      name: 'Ethereum',
      icon: <IconEthereum className="size-4" />,
      tokenList: [
        // {
        //   id: 'ethereum-usdc',
        //   symbol: 'USDC',
        //   type: 'hypercore' as const,
        //   address: getEvmUsdcContractAddress(ChainType.ETHEREUM),
        // },
        {
          id: 'ethereum-eth',
          symbol: 'ETH',
          type: 'hyperunit' as const,
          assetAddr: 'eth',
          depositFeeKey: 'ethereum-depositFee',
          depositEtaKey: 'ethereum-depositEta',
          minDeposit: 0.05,
        },
        // {
        //   id: 'ethereum-usde',
        //   symbol: 'USDE',
        //   type: 'layerzero',
        //   depositEtaString: '3m',
        //   address: getEvmUsdeContractAddress(ChainType.ETHEREUM),
        // },
      ],
    },

    // {
    //   id: ChainType.BASE,
    //   name: 'Base',
    //   icon: <IconBase className="size-4" />,
    //   tokenList: [
    //     {
    //       id: 'base-usdc',
    //       symbol: 'USDC',
    //       type: 'hypercore' as const,
    //       address: getEvmUsdcContractAddress(ChainType.BASE),
    //     },
    //     // {
    //     //   id: 'base-usde',
    //     //   symbol: 'USDE',
    //     //   type: 'layerzero',
    //     //   depositEtaString: '20s',
    //     //   address: getEvmUsdeContractAddress(ChainType.BASE),
    //     // },
    //   ],
    // },
    // {
    //   id: ChainType.BSC,
    //   name: 'BSC',
    //   icon: <IconBSC className="size-4" />,
    //   tokenList: [
    //     {
    //       id: 'bsc-usdc',
    //       symbol: 'USDC',
    //       type: 'hypercore' as const,
    //       address: getEvmUsdcContractAddress(ChainType.BSC),
    //     },
    //     // {
    //     //   id: 'bsc-usde',
    //     //   symbol: 'USDE',
    //     //   type: 'layerzero',
    //     //   depositEtaString: '20s',
    //     //   address: getEvmUsdeContractAddress(ChainType.BSC),
    //     // },
    //   ],
    // },
  ] satisfies (ChainOption | false)[]
).filter(truthy) as ChainOption[];

export const FromChainOptionsByLighter = (
  [
    {
      id: ChainType.SOLANA,
      name: 'Solana',
      icon: <SolIcon className="size-4" />,
      tokenList: [
        {
          id: 'solana-usdc',
          symbol: 'USDC',
          type: 'hypercore' as const,
          address: SOLANA_USDC_MINT,
        },
      ],
    },
    // {
    //   id: ChainType.ETHEREUM,
    //   name: 'Ethereum',
    //   icon: <IconEthereum className="size-4" />,
    //   tokenList: [
    //     {
    //       id: 'ethereum-usdc',
    //       symbol: 'USDC',
    //       type: 'hypercore' as const,
    //       address: getEvmUsdcContractAddress(ChainType.ETHEREUM),
    //     },
    //   ],
    // },
    {
      id: ChainType.ARBITRUM,
      name: 'Arbitrum',
      icon: <IconArbitrum className="size-4" />,
      tokenList: [
        {
          id: 'arbitrum-usdc',
          symbol: 'USDC',
          type: 'hypercore' as const,
          address: getEvmUsdcContractAddress(ChainType.ARBITRUM),
        },
      ],
    },
    {
      id: ChainType.BASE,
      name: 'Base',
      icon: <IconBase className="size-4" />,
      tokenList: [
        {
          id: 'base-usdc',
          symbol: 'USDC',
          type: 'hypercore' as const,
          address: getEvmUsdcContractAddress(ChainType.BASE),
        },
      ],
    },
    {
      id: ChainType.AVALANCHE,
      name: 'Avalanche C-Chain',
      icon: <IconAvalanche className="size-4" />,
      tokenList: [
        {
          id: 'avalanche-usdc',
          symbol: 'USDC',
          type: 'hypercore' as const,
          address: getEvmUsdcContractAddress(ChainType.AVALANCHE),
        },
      ],
    },
    {
      id: ChainType.HYPEREVM,
      name: 'HyperEVM',
      icon: <HyperliquidIcon className="size-4" />,
      tokenList: [
        {
          id: 'hyperevm-usdc',
          symbol: 'USDC',
          type: 'hypercore' as const,
          address: getEvmUsdcContractAddress(ChainType.HYPEREVM),
        },
      ],
    },
  ] satisfies (ChainOption | false)[]
).filter(truthy) as ChainOption[];

export const getChainIcon = (chain: ChainType, networkV2?: NetworkV2) => {
  return (
    networkV2 === NetworkV2.Hypercore
      ? FromChainOptions
      : FromChainOptionsByLighter
  ).find((option) => option.id === chain)?.icon;
};

export const getChainName = (chain: ChainType, networkV2?: NetworkV2) => {
  return (
    networkV2 === NetworkV2.Hypercore
      ? FromChainOptions
      : FromChainOptionsByLighter
  ).find((option) => option.id === chain)?.name;
};
