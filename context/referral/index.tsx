import { createContext } from 'react';
import { useReferral } from './useReferral';
import { QueryObserverResult, RefetchOptions } from '@tanstack/react-query';
import {
  ReferralCode,
  // ReferralNetwork,
  ReferralStats,
  PointsSummaryResponse,
  ReflinkResponse,
  ReflinkCheckResponse,
  ReflinkCreateResponse,
  ReflinkBindResponse,
} from '@/api/referral';
import type { ClaimRewardResponse } from '@/api/referral';
import { TelegramInfoData } from '@/api/telegram';
import { atomWithStorage } from 'jotai/utils';
import { atom } from 'jotai';

export interface ReferralContextProps {
  isTGConneted: boolean;
  telegramInfoData: TelegramInfoData | undefined;
  refetchTelegramInfo: (options?: RefetchOptions) => void;
  referralCode: ReferralCode[] | undefined;
  referralCodeLoading: boolean;
  referralCodeError: Error | null;
  refetchReferralCode: (options?: RefetchOptions) => void;
  updateReferralCode: (custom_code: string) => void;
  claimReferralReward: () => Promise<ClaimRewardResponse | undefined>;
  referralStats: ReferralStats | undefined;
  referralStatsLoading: boolean;
  referralStatsError: Error | null;
  refetchReferralStats: (options?: RefetchOptions) => void;
  // referralNetwork: ReferralNetwork | undefined;
  // referralNetworkLoading: boolean;
  // referralNetworkError: Error | null;
  // refetchReferralNetwork: (options?: RefetchOptions) => void;
  pointsSummary: PointsSummaryResponse | undefined;
  pointsSummaryLoading: boolean;
  pointsSummaryError: Error | null;
  refetchPointsSummary: (options?: RefetchOptions) => void;
  reflinkData: ReflinkResponse | undefined;
  fetchReflinkLoading: boolean;
  fetchReflinkError: Error | null;
  refetchReflink: (
    options?: RefetchOptions,
  ) => Promise<QueryObserverResult<ReflinkResponse, Error>>;
  checkReflinkAvailability: (
    reflinkCode: string,
  ) => Promise<ReflinkCheckResponse | undefined>;
  createReflink: (
    wallet_address: string,
    reflinkCode: string,
  ) => Promise<ReflinkCreateResponse | undefined>;
  bindReflink: (
    wallet_address: string,
    reflinkCode: string,
  ) => Promise<ReflinkBindResponse | undefined>;
}
export const ReferralContext = createContext<ReferralContextProps>({
  isTGConneted: false,
  telegramInfoData: undefined,
  refetchTelegramInfo: () => {},
  referralCode: [],
  referralCodeLoading: false,
  referralCodeError: null,
  refetchReferralCode: () => {},
  updateReferralCode: () => {},
  claimReferralReward: async () => undefined,
  referralStats: undefined,
  referralStatsLoading: false,
  referralStatsError: null,
  refetchReferralStats: () => {},
  // referralNetwork: undefined,
  // referralNetworkLoading: false,
  // referralNetworkError: null,
  // refetchReferralNetwork: () => {},
  pointsSummary: undefined,
  pointsSummaryLoading: false,
  pointsSummaryError: null,
  refetchPointsSummary: () => {},
  reflinkData: undefined,
  fetchReflinkLoading: false,
  fetchReflinkError: null,
  refetchReflink: async () =>
    ({}) as QueryObserverResult<ReflinkResponse, Error>,
  checkReflinkAvailability: async () => undefined,
  createReflink: async () => undefined,
  bindReflink: async () => undefined,
});

export const ReferralContextProvider = ({
  children,
  isBackup,
}: {
  children: React.ReactNode;
  isBackup?: boolean;
}) => {
  const referral = useReferral(isBackup);

  return (
    <ReferralContext.Provider
      value={{
        ...referral,
      }}
    >
      {children}
    </ReferralContext.Provider>
  );
};

export const reflinkCodeAtom = atom<string | undefined>(undefined);
export const isBindingReflinkAtom = atom<boolean | undefined>(undefined);
export const isRequestCheckWalletAuthWithoutCodeAtom = atom<
  boolean | undefined
>(undefined);
export const enterWithoutCodeSuccessAtom = atomWithStorage<boolean | undefined>(
  'enter_without_code_success',
  undefined,
);
export const accessTokenAtom = atom<string | undefined>(undefined);
