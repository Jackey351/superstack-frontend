import { chainConfig } from '../layerzero/usdeConfig';
import { ChainType } from '../store';
import { DepositFromOutside, InitialBalance } from './types';
import { arbitrum, base, bsc, mainnet } from 'wagmi/chains';
import { hyperEvmMainnet } from '@/context/wagmi';
export const StorageKey = 'deposit-from-outside-map';
export const BalanceStorageKey = 'deposit-initial-balances';

export function getEvmChainId(selectedChain: ChainType | null) {
  switch (selectedChain) {
    case ChainType.ETHEREUM:
      return mainnet.id;
    case ChainType.ARBITRUM:
      return arbitrum.id;
    case ChainType.BASE:
      return base.id;
    case ChainType.BSC:
      return bsc.id;
    case ChainType.HYPEREVM:
      return hyperEvmMainnet.id;
    default:
      return mainnet.id;
  }
}

export const getChainName = (chain: ChainType) => {
  switch (chain) {
    case ChainType.HYPERCORE:
      return 'HyperCore';
    case ChainType.HYPEREVM:
      return 'HyperEVM';
    case ChainType.SOLANA:
      return 'Solana';
    case ChainType.ETHEREUM:
      return 'Ethereum';
    case ChainType.ARBITRUM:
      return 'Arbitrum';
    case ChainType.BASE:
      return 'Base';
    case ChainType.BSC:
      return 'BSC';
  }
};

export function isEvmChain(selectedChain: ChainType | null) {
  return [
    ChainType.ETHEREUM,
    ChainType.ARBITRUM,
    ChainType.BASE,
    ChainType.BSC,
    ChainType.HYPEREVM,
  ].includes(selectedChain as ChainType);
}

export function getEvmUsdcContractAddress(selectedChain: ChainType | null) {
  switch (selectedChain) {
    case ChainType.ETHEREUM:
      return '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
    case ChainType.ARBITRUM:
      return '0xaf88d065e77c8cC2239327C5EDb3A432268e5831';
    case ChainType.BASE:
      return '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
    case ChainType.BSC:
      return '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d';
    case ChainType.AVALANCHE:
      return '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E';
    case ChainType.HYPEREVM:
      return '0xb88339CB7199b77E23DB6E890353E22632Ba630f';
  }
}

export function getEvmUsdeContractAddress(selectedChain: ChainType | null) {
  switch (selectedChain) {
    case ChainType.ETHEREUM:
      return chainConfig[selectedChain as 'ethereum'].token.address;
    case ChainType.ARBITRUM:
      return chainConfig[selectedChain as 'arbitrum'].token.address;
    case ChainType.BASE:
      return chainConfig[selectedChain as 'base'].token.address;
    default:
      return '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34';
  }
}

export function getEvmChain(selectedChain: ChainType) {
  switch (selectedChain) {
    case ChainType.ETHEREUM:
      return mainnet;
    case ChainType.ARBITRUM:
      return arbitrum;
    case ChainType.BASE:
      return base;
    case ChainType.BSC:
      return bsc;
  }
}

export function generateSubscriptionKey(params: DepositFromOutside): string {
  return `${params.sourceNetwork}-${params.sourceAddress}-${params.tokenAddress}-${params.targetNetwork}`;
}
// Deprecated
// Helper function to save initial balance to localStorage
export function saveInitialBalance(subscriptionKey: string, balance: string) {
  try {
    const existingBalancesStr = localStorage.getItem(BalanceStorageKey);
    let existingBalances: Record<string, InitialBalance> = {};

    if (existingBalancesStr) {
      existingBalances = JSON.parse(existingBalancesStr);
    }

    existingBalances[subscriptionKey] = {
      subscriptionKey,
      balance,
      timestamp: Date.now(),
    };

    localStorage.setItem(BalanceStorageKey, JSON.stringify(existingBalances));
    console.log(`Saved initial balance for ${subscriptionKey}: ${balance}`);
  } catch (error) {
    console.error('Error saving initial balance:', error);
  }
}
// Deprecated
// Helper function to get initial balance from localStorage
export function getInitialBalance(subscriptionKey: string): string | null {
  try {
    const existingBalancesStr = localStorage.getItem(BalanceStorageKey);
    if (existingBalancesStr) {
      const existingBalances: Record<string, InitialBalance> =
        JSON.parse(existingBalancesStr);
      return existingBalances[subscriptionKey]?.balance || null;
    }
  } catch (error) {
    console.error('Error getting initial balance:', error);
  }
  return null;
}

// Deprecated
// Helper function to remove initial balance from localStorage
export function removeInitialBalance(subscriptionKey: string) {
  try {
    const existingBalancesStr = localStorage.getItem(BalanceStorageKey);
    if (existingBalancesStr) {
      const existingBalances: Record<string, InitialBalance> =
        JSON.parse(existingBalancesStr);
      delete existingBalances[subscriptionKey];
      localStorage.setItem(BalanceStorageKey, JSON.stringify(existingBalances));
      console.log(`Removed initial balance for ${subscriptionKey}`);
    }
  } catch (error) {
    console.error('Error removing initial balance:', error);
  }
}
