import {
  DelegatorSummaryResponse,
  UserVaultEquitiesResponse,
} from '@nktkas/hyperliquid';
import { atom } from 'jotai';
import { ValidatorItem } from './hyperliquid/getValidatorList';
import { HyperbeatVaultSummary } from './hyperbeat';

export const userVaultEquitiesAtom = atom<{
  data: UserVaultEquitiesResponse;
  isLoading: boolean;
}>({
  data: [],
  isLoading: false,
});

export const delegatorSummaryAtom = atom<{
  data?: DelegatorSummaryResponse;
  isLoading: boolean;
}>({
  data: undefined,
  isLoading: false,
});

export const validatorListAtom = atom<{
  data?: ValidatorItem[];
  isLoading: boolean;
}>({
  data: undefined,
  isLoading: false,
});

export const hyperbeatVaultListAtom = atom<{
  data?: HyperbeatVaultSummary[];
  isLoading: boolean;
}>({
  data: undefined,
  isLoading: false,
});
