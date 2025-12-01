import {
  fetchReferralCode,
  fetchReferralStats,
  updateReferralCode as updateReferralCodeAPI,
  claimReferralReward as _claimReferralRewardAPI,
  fetchPointsSummary,
  fetchReflink,
  checkReflinkAvailability,
  createReflink,
  bindReferral,
} from '@/api/referral';
import { useQuery } from '@tanstack/react-query';
import { Hex } from 'viem';
import {
  useActiveWallet,
  useConnect,
  useWalletBackup,
} from 'superstack-wallet-sdk';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { requestTelegramInfo } from '@/api/telegram';
import { usePathname } from 'next/navigation';

export function useReferral(isBackup?: boolean) {
  const pathname = usePathname();
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const { wallet: backupWallet } = useWalletBackup();
  const { connect } = useConnect();

  const solanaAddress = isBackup
    ? backupWallet?.solanaAddress
    : wallet?.solanaAddress;

  const {
    data: telegramInfoData,
    // isLoading: isSessionLoading,
    // isError: isSessionError,
    refetch: refetchTelegramInfo,
  } = useQuery({
    queryKey: ['telegram-info', solanaAddress as Hex],
    queryFn: ({ queryKey: [, params] }) => requestTelegramInfo(params),
    enabled: !!solanaAddress,
    retry: false,
  });

  const isTGConneted = !!telegramInfoData?.telegram_user;

  const {
    data: pointsSummary,
    isLoading: pointsSummaryLoading,
    error: pointsSummaryError,
    refetch: refetchPointsSummary,
  } = useQuery({
    queryKey: [
      'points-summary',
      solanaAddress as string,
      {
        //  period: '7d', trading_type: 'perps'
      },
    ],
    queryFn: ({ queryKey: [, address, params] }) =>
      fetchPointsSummary(address, params),
    enabled: !!solanaAddress,
    // && isTGConneted,
    retry: false,
    refetchInterval: () => (pathname === '/rewards' ? 5000 : false),
  });

  const {
    data: referralCode,
    isLoading: referralCodeLoading,
    error: referralCodeError,
    refetch: refetchReferralCode,
  } = useQuery({
    queryKey: ['referral-code', solanaAddress as string],
    queryFn: ({ queryKey: [, address] }) =>
      fetchReferralCode({ wallet_address: address }),
    enabled: false,
    // enabled: !!solanaAddress && isTGConneted,
    // refetchInterval: () => (pathname === '/rewards' ? 5000 : false),
  });

  const {
    data: referralStats,
    isLoading: referralStatsLoading,
    error: referralStatsError,
    refetch: refetchReferralStats,
  } = useQuery({
    queryKey: ['referral-stats', solanaAddress as string],
    queryFn: ({ queryKey: [, address] }) =>
      fetchReferralStats({ wallet_address: address }),
    enabled: !!solanaAddress,
    // && isTGConneted,
    refetchInterval: () => (pathname === '/rewards' ? 5000 : false),
  });

  // const {
  //   data: referralNetwork,
  //   isLoading: referralNetworkLoading,
  //   error: referralNetworkError,
  //   refetch: refetchReferralNetwork,
  // } = useQuery({
  //   queryKey: ['referral-network', solanaAddress as string],
  //   queryFn: ({ queryKey: [, address] }) =>
  //     fetchReferralNetwork({ wallet_address: address }),
  //   enabled: !!solanaAddress && isTGConneted,
  // });

  const updateReferralCode = async (custom_code: string) => {
    if (!solanaAddress) {
      connect();
      return;
    }
    try {
      const res = await updateReferralCodeAPI({
        wallet_address: solanaAddress,
        custom_code,
      });
      if (res?.code) {
        toast.success(t('Referral_Code_Updated'));
      } else {
        throw new Error();
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(
          error?.response?.data?.error ?? t('Failed_Update_Referral'),
        );
      } else {
        toast.error(t('Failed_Update_Referral'));
      }
    }
  };

  const claimReferralReward = async () => {
    if (!solanaAddress) {
      connect();
      return;
    }
    try {
      const res = await _claimReferralRewardAPI({
        wallet_address: solanaAddress,
      });
      if (res?.amount_claimed && res.amount_claimed > 0) {
        toast.success(t('Referral_Reward_Claimed'));
        refetchReferralStats();
        return res;
      }
      throw new Error();
    } catch (error) {
      const errorMessage = t('Failed_Claim_Referral');
      if (error instanceof AxiosError) {
        toast.error(error?.response?.data?.error ?? errorMessage);
      } else {
        toast.error(errorMessage);
      }
      return undefined;
    }
  };

  const {
    data: reflinkData,
    error: fetchReflinkError,
    refetch: refetchReflink,
    isFetching: fetchReflinkLoading,
  } = useQuery({
    queryKey: ['reflink', solanaAddress as string],
    queryFn: ({ queryKey: [, address] }) =>
      fetchReflink({ wallet_address: address }),
    enabled: !!solanaAddress,
    // && isTGConneted,
    // refetchInterval: () => (pathname === '/rewards' ? 5000 : false),
  });

  const checkReflinkAvailabilityData = async (code: string) => {
    try {
      const res = await checkReflinkAvailability({ code });
      return res;
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(error?.response?.data?.error ?? t('Failed_Check_Reflink'));
      } else {
        toast.error(t('Failed_Check_Reflink'));
      }
      return undefined;
    }
  };

  const createReflinkData = async (wallet_address: string, code: string) => {
    try {
      const res = await createReflink({ wallet_address, code });
      if (res?.code) {
        toast.success(t('Reflink_Created'));
        return res;
      }
      throw new Error();
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(error?.response?.data?.error ?? t('Failed_Create_Reflink'));
      } else {
        toast.error(t('Failed_Create_Reflink'));
      }
      return undefined;
    }
  };

  const bindReflinkData = async (wallet_address: string, code: string) => {
    try {
      const res = await bindReferral({ wallet_address, code });
      if (res?.success) {
        toast.success(t('Reflink_Bind'));
        return res;
      }
      throw new Error();
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(error?.response?.data?.error ?? t('Failed_Bind_Reflink'));
      } else {
        toast.error(t('Failed_Bind_Reflink'));
      }
      return undefined;
    }
  };

  return {
    isTGConneted,
    telegramInfoData,
    refetchTelegramInfo,
    referralCode,
    referralCodeLoading,
    referralCodeError,
    refetchReferralCode,
    updateReferralCode,
    claimReferralReward,
    referralStats,
    referralStatsLoading,
    referralStatsError,
    refetchReferralStats,
    // referralNetwork,
    // referralNetworkLoading,
    // referralNetworkError,
    // refetchReferralNetwork,
    pointsSummary,
    pointsSummaryLoading,
    pointsSummaryError,
    refetchPointsSummary,
    reflinkData,
    fetchReflinkLoading,
    fetchReflinkError,
    refetchReflink,
    checkReflinkAvailability: checkReflinkAvailabilityData,
    createReflink: createReflinkData,
    bindReflink: bindReflinkData,
  };
}
