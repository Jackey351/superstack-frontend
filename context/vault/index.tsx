import { VaultItem } from '@/api/vaults';
import { ValidatorItem } from './hyperliquid/getValidatorList';
import { createContext, FC, ReactNode, useEffect, useMemo } from 'react';
import { useStake } from './hyperliquid/stake';
import { useVault } from './hyperliquid/vault';
import {
  DelegationsResponse,
  DelegatorHistoryResponse,
  DelegatorRewardsResponse,
  DelegatorSummaryResponse,
  LeadingVaultsResponse,
  UserVaultEquitiesResponse,
  VaultDetailsResponse,
} from '@nktkas/hyperliquid';
import { useHyperbeat } from './hyperbeat';
import { HyperbeatVaultSummary } from './hyperbeat';
import { HyperbeatVaultPointsResponse } from '@/api/hyperbeat';
import { useSetAtom } from 'jotai';
import { hyperbeatVaultListAtom } from './atom';

export interface VaultContext {
  vault: {
    vaultList: {
      data: Array<VaultItem & { description?: string }>;
      error: Error | null;
      status: 'pending' | 'error' | 'success';
      isLoading: boolean;
    };
    hlpVault: VaultItem | undefined;
    userVaultList: Array<VaultItem & { description?: string }>;
    hlpVaultEquity: UserVaultEquitiesResponse[number] | undefined;
    nonHlpVaultEquities: UserVaultEquitiesResponse;
    userVaultEquities: UserVaultEquitiesResponse;
    refetchVaultsData: () => void;
    userVaultsDetails: {
      data: VaultDetailsResponse[];
      isLoading: boolean;
    };
    userLeadingVaults: {
      data: LeadingVaultsResponse;
      status: 'pending' | 'error' | 'success';
    };
  };
  hyperbeat: {
    hyperbeatVaultList: HyperbeatVaultSummary[];
    refetchHyperbeatData: () => void;
    isLoading: boolean;
    vaultPointsData: {
      data: HyperbeatVaultPointsResponse['data']['points'];
      isLoading: boolean;
    };
  };
  stake: {
    validatorsList: {
      data: ValidatorItem[];
      error: Error | null;
      status: 'pending' | 'error' | 'success';
    };
    delegations: {
      data: DelegationsResponse;
      refetch: () => void;
    };
    delegatorRewards: DelegatorRewardsResponse;
    delegatorSummary: {
      data: DelegatorSummaryResponse;
      refetch: () => void;
    };
    delegatorHistory: {
      data: DelegatorHistoryResponse;
      refetch: () => void;
    };
    availableToStakeInNative: number;
    refetchStakeData: () => void;
  };
}

export const VaultContext = createContext<VaultContext>({
  vault: {
    vaultList: {
      data: [],
      error: null,
      status: 'pending',
      isLoading: true,
    },
    hlpVault: undefined,
    userVaultList: [],
    hlpVaultEquity: undefined,
    userVaultEquities: [],
    nonHlpVaultEquities: [],
    refetchVaultsData: () => {},
    userVaultsDetails: {
      data: [],
      isLoading: true,
    },
    userLeadingVaults: {
      data: [],
      status: 'pending',
    },
  },
  hyperbeat: {
    hyperbeatVaultList: [],
    refetchHyperbeatData: () => {},
    isLoading: true,
    vaultPointsData: {
      data: [],
      isLoading: true,
    },
  },
  stake: {
    validatorsList: {
      data: [],
      error: null,
      status: 'pending',
    },
    delegations: {
      data: [],
      refetch: () => {},
    },
    delegatorSummary: {
      data: {
        delegated: '0',
        undelegated: '0',
        totalPendingWithdrawal: '0',
        nPendingWithdrawals: 0,
      },
      refetch: () => {},
    },
    delegatorHistory: {
      data: [],
      refetch: () => {},
    },
    delegatorRewards: [],
    availableToStakeInNative: 0,
    refetchStakeData: () => {},
  },
});

export const VaultContextProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const setHyperbeatVaultList = useSetAtom(hyperbeatVaultListAtom);
  const vault = useVault();
  const hyperbeat = useHyperbeat();
  const stake = useStake();

  const value = useMemo(() => {
    return { vault, stake, hyperbeat };
  }, [vault, stake, hyperbeat]);

  useEffect(() => {
    // sync the hyperbeat vault list to the atom
    setHyperbeatVaultList({
      data: hyperbeat.hyperbeatVaultList,
      isLoading: hyperbeat.isLoading,
    });
  }, [hyperbeat, setHyperbeatVaultList]);

  return (
    <VaultContext.Provider value={value}>{children}</VaultContext.Provider>
  );
};
