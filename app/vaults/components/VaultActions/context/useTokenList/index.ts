import { useMemo } from 'react';
import { VaultActionsType } from '../types';
import { useHyperliquidTokenList } from './useHyperliquidTokenList';
import { useHyperbeatTokenList } from './useHyperbeatTokenList';

export interface VaultActionsToken {
  id: string;
  hyperevmAddress?: `0x${string}`;
  hypercoreAddress: string;
  name: string;
  symbol: string;
  decimals: number;
  hyperevmDecimals: number;
  amountUSD: string;
  amountNative: string;
  hyperevmAmountUSD: string;
  hyperevmAmountNative: string;
  imageUrl: string;
  usdPrice: number;
  isHyperPerpsUSDC: boolean;
  isHyperSpotUSDC: boolean;
  hypercoreIndex: number;
  isHYPE: boolean;
  hyperbeat?: {
    capacity?: {
      max: number;
      current: number;
      tokenSymbol: string;
    };
  };
}

export function useTokenList({
  isOpen,
  type,
  selectedVaultAddress,
  selectedValidatorAddress,
}: {
  isOpen: boolean;
  type: VaultActionsType;
  selectedVaultAddress?: string;
  selectedValidatorAddress?: string;
}) {
  const hyperliquidTokenList = useHyperliquidTokenList({
    type,
    selectedVaultAddress,
    selectedValidatorAddress,
  });
  const hyperbeatTokenList = useHyperbeatTokenList({
    isOpen,
    type,
    selectedVaultAddress,
  });

  return useMemo(() => {
    return {
      availableTokenList: [
        ...hyperliquidTokenList,
        ...hyperbeatTokenList.availableTokenList,
      ],
      hyperbeatWithdrawDestinationTokenList:
        hyperbeatTokenList.destinationTokenList,
    };
  }, [hyperliquidTokenList, hyperbeatTokenList]);
}
