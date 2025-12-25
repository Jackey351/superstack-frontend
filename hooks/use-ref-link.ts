import { requestCheckWalletAuthWithoutCode } from '@/api/auth';
import { bindReferral } from '@/api/referral';
import {
  enterWithoutCodeSuccessAtom,
  isBindingReflinkAtom,
  isRequestCheckWalletAuthWithoutCodeAtom,
} from '@/context/referral';
import axios, { AxiosError } from 'axios';
import { useAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { useReferral } from './use-referral';

export function useRefLink() {
  const t = useTranslations();
  // const [, setReflinkCode] = useAtom(reflinkCodeAtom);
  const [, setEnterWithoutCodeSuccess] = useAtom(enterWithoutCodeSuccessAtom);
  const [isBindingReflink, setIsBindingReflink] = useAtom(isBindingReflinkAtom);
  const [
    isRequestCheckWalletAuthWithoutCode,
    setIsRequestCheckWalletAuthWithoutCode,
  ] = useAtom(isRequestCheckWalletAuthWithoutCodeAtom);
  const { refetchReflink } = useReferral();

  const handleEnterWithoutCode = useCallback(
    async function retry(walletAddress: string) {
      try {
        if (isRequestCheckWalletAuthWithoutCode) {
          return;
        }
        setIsRequestCheckWalletAuthWithoutCode(true);
        await requestCheckWalletAuthWithoutCode({
          wallet_address: walletAddress,
        });
        setEnterWithoutCodeSuccess(true);
      } catch (error) {
        setEnterWithoutCodeSuccess(false);
        if (
          axios.isAxiosError(error) &&
          error?.response?.status &&
          ((error.response.status >= 500 && error.response.status < 600) ||
            error.status === 408)
        ) {
          setTimeout(async () => {
            await retry(walletAddress);
          }, 1000);
        }
      }
      setIsRequestCheckWalletAuthWithoutCode(false);
    },
    [
      isRequestCheckWalletAuthWithoutCode,
      setEnterWithoutCodeSuccess,
      setIsRequestCheckWalletAuthWithoutCode,
    ],
  );

  const bindReflinkData = useCallback(
    async function bind(
      wallet_address: string,
      code: string,
      successCallback?: () => void,
    ) {
      let firstError = true;
      async function retry() {
        try {
          if (isBindingReflink) {
            return;
          }
          setIsBindingReflink(true);
          const res = await bindReferral({ wallet_address, code });
          if (res?.success) {
            if (!res?.already_exists) {
              toast.success(t('Welcome to Superstack'));
              successCallback?.();
              refetchReflink();
            } else {
              // toast.error(t('Reflink_Already_Exists'));
            }
            // setReflinkCode(undefined);
            setEnterWithoutCodeSuccess(true);
            setIsBindingReflink(false);
            return res;
          }
          throw new AxiosError();
        } catch (error) {
          if (firstError) {
            if (axios.isAxiosError(error)) {
              toast.error(error?.response?.data?.error ?? t('Invalid reflink'));
            } else {
              toast.error(t('Failed_Bind_Reflink'));
            }
            firstError = false;
          }
          if (
            axios.isAxiosError(error) &&
            error?.response?.status &&
            ((error.response.status >= 500 && error.response.status < 600) ||
              error.status === 408)
          ) {
            setTimeout(async () => {
              await retry();
            }, 1000);
          }
        }
        setIsBindingReflink(false);
      }
      return retry();
    },
    [
      isBindingReflink,
      setEnterWithoutCodeSuccess,
      setIsBindingReflink,
      t,
      refetchReflink,
    ],
  );

  return {
    isRequestCheckWalletAuthWithoutCode,
    isBindingReflink,
    handleEnterWithoutCode,
    bindReflinkData,
  };
}
