import React, { useCallback, useEffect, useState } from 'react';
import { InputOTPGroup, InputOTPSlot } from '../ui/input-otp';
import { InputOTP } from '../ui/input-otp';
import { REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import {
  requestCheckWalletAuth,
  checkAccessCodeAuthorization,
} from '@/api/auth';
import ArrowBackIcon from '@/public/wallet/arrow_back.svg';
import { useRouter } from 'next/navigation';
import Waiting from './Waiting';
import Done from './Done';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useWalletConnectContext } from '../WalletConnect/context';
import {
  reflinkCodeAtom,
  enterWithoutCodeSuccessAtom,
} from '@/context/referral';
import { useRefLink } from '@/hooks/use-ref-link';
import { atom, useAtom } from 'jotai';
import ReflinkForm from './ReflinkForm';
import AccessCodeForm from './AccessCodeForm';
import { IS_PROD_ENV } from '@/constants';
import { useActiveWallet } from '@/context/wallet';
import { useWalletStatus } from 'superstack-wallet-sdk';

const enableWithoutCode =
  process.env.NEXT_PUBLIC_ENABLE_ENTER_WITHOUT_CODE === 'true';

export const isInvitedAtom = atom(false);
export const isAccessCodeAuthorizedAtom = atom(false);

let timeout: NodeJS.Timeout;
const InviteCode = () => {
  const [isInvited, setIsInvited] = useAtom(isInvitedAtom);
  const [isAccessCodeAuthorized, setIsAccessCodeAuthorized] = useAtom(
    isAccessCodeAuthorizedAtom,
  );
  const { wallet, isInitialized, connect, disconnect } = useActiveWallet();
  const { isInitialized: isSDKInitialized } = useWalletStatus();
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [step, setStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [isCheckingAuth, setIsCheckingAuth] = useState(false);
  const [isCheckingAccessCode, setIsCheckingAccessCode] = useState(false);
  const isLoading =
    !isInitialized || (!code && isCheckingAuth) || isCheckingAccessCode;
  const [showEnterWithoutCode, setShowEnterWithoutCode] = useState(true);
  const router = useRouter();
  const t = useTranslations();
  const { isOpen, setIsOpen, isEventListenerAdded } = useWalletConnectContext();
  const [reflinkCode] = useAtom(reflinkCodeAtom);
  const [, setEnterWithoutCodeSuccess] = useAtom(enterWithoutCodeSuccessAtom);
  const { handleEnterWithoutCode, bindReflinkData } = useRefLink();
  const isAuthenticated = !!wallet?.solanaAddress;

  useEffect(() => {
    if (reflinkCode && wallet?.rootSolanaAddress) {
      bindReflinkData(wallet?.rootSolanaAddress, reflinkCode);
      // fetchReferralNetwork({ wallet_address: wallet?.solanaAddress });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet?.rootSolanaAddress, reflinkCode]);

  // useEffect(() => {
  //   if (enterWithoutCodeSuccess === false && wallet?.solanaAddress) {
  //     console.log('handleEnterWithoutCode');
  //     handleEnterWithoutCode(wallet?.solanaAddress);
  //   }
  // }, [
  //   bindReflinkData,
  //   wallet?.solanaAddress,
  //   reflinkCode,
  //   enterWithoutCodeSuccess,
  //   handleEnterWithoutCode,
  // ]);

  // const handleEnterWithoutCode = async () => {
  //   try {
  //     if (isCheckingAuth) {
  //       return;
  //     }
  //     setIsCheckingAuth(true);
  //     const res = await requestCheckWalletAuthWithoutCode({
  //       wallet_address: wallet!.solanaAddress!,
  //     });
  //     if (res.status === 'Success' || res.status === 'AlreadyExists') {
  //       setIsInvited(true);
  //       setErrorMessage('');
  //       router.push('/');
  //     } else {
  //       setIsInvited(false);
  //       setCodeError(true);
  //       setErrorMessage('Authorization failed. Please try again');
  //     }
  //   } catch (e) {
  //     console.error(e);
  //     toast.error(t('Network Error'));
  //   } finally {
  //     setIsCheckingAuth(false);
  //   }
  // };

  const checkAccessCode = useCallback(async () => {
    if (!wallet?.rootSolanaAddress) return;

    setIsCheckingAccessCode(true);
    try {
      const res = await checkAccessCodeAuthorization({
        wallet_address: wallet.rootSolanaAddress,
      });

      setIsAccessCodeAuthorized(res.status === 'Authorized');
    } catch (err) {
      console.error('Failed to check access code:', err);
      setIsAccessCodeAuthorized(false);
    } finally {
      setIsCheckingAccessCode(false);
    }
  }, [setIsAccessCodeAuthorized, wallet?.rootSolanaAddress]);

  const fetchInviteStatus = useCallback(
    async (code?: string) => {
      setIsCheckingAuth(true);
      requestCheckWalletAuth({
        wallet_address: wallet!.rootSolanaAddress!,
        invite_code: code,
      })
        .then((res) => {
          if (res.status === 'Authorized') {
            setIsInvited(true);
            setErrorMessage('');
          } else if (res.status === 'BindSuccess') {
            setIsInvited(true);
            setErrorMessage('');
            router.push('/');
          } else if (res.status === 'BindFailed') {
            setIsInvited(false);
            setCodeError(true);
            setErrorMessage('Invalid Code. Please try again');
            setShowEnterWithoutCode(false);
            setTimeout(() => {
              setErrorMessage('');
              setCode('');
              setCodeError(false);
              setShowEnterWithoutCode(true);
            }, 20000);
          } else {
            setIsInvited(false);
            setErrorMessage('');
          }
          setIsOpen(false);
        })
        .catch((err) => {
          // for network error
          toast.warning(t('Network Error'));
          disconnect();
          return;
          setIsInvited(false);
          setErrorMessage(
            err.response?.data.message || 'Failed to verify code',
          );
          setCodeError(true);
          setTimeout(() => {
            setErrorMessage('');
            setCode('');
            setCodeError(false);
          }, 2000);
        })
        .finally(() => {
          setIsCheckingAuth(false);
        });
    },
    [disconnect, router, setIsInvited, setIsOpen, t, wallet],
  );
  const handleChange = useCallback(
    (value: string) => {
      setCode(value);
      if (value.length < 6) {
        setCodeError(false);
        setErrorMessage('');
        return;
      }
      if (value.length === 6) {
        fetchInviteStatus(value);
      }
    },
    [fetchInviteStatus],
  );

  // const handleRequestCode = () => {
  //   setStep(1);
  // };

  const handleGoBack = () => {
    if (step === 0) {
      disconnect();
    } else if (step === 1) {
      setStep(0);
    } else {
      setStep(1);
    }
  };

  const handleDone = () => {
    disconnect();
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setStep(0);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isSDKInitialized) {
      if (isAuthenticated) {
        if (wallet?.rootSolanaAddress) {
          // Check both access code and invite status
          checkAccessCode();
          fetchInviteStatus();
          if (isEventListenerAdded) {
            setTimeout(() => {
              connect(true);
            }, 100);
          }
        }
      } else if (isEventListenerAdded) {
        setEnterWithoutCodeSuccess(undefined);
        setTimeout(() => {
          connect();
        }, 100);
        // connect();
      }
    }
  }, [
    isEventListenerAdded,
    connect,
    fetchInviteStatus,
    checkAccessCode,
    isAuthenticated,
    isSDKInitialized,
    setIsInvited,
    wallet?.rootSolanaAddress,
    setEnterWithoutCodeSuccess,
  ]);

  useEffect(() => {
    setCode('');
  }, [wallet?.rootSolanaAddress]);

  useEffect(() => {
    if (step === 1) {
      timeout = setTimeout(() => {
        setStep(2);
      }, 1000);
    } else {
      clearTimeout(timeout);
    }
  }, [step]);

  useEffect(() => {
    if (isInvited && !isAuthenticated) {
      setIsInvited(false);
    }
  }, [isInvited, isAuthenticated, setIsInvited]);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsAccessCodeAuthorized(false);
    }
  }, [isAuthenticated, setIsAccessCodeAuthorized]);

  useEffect(() => {
    if (codeError) {
      const timer = setTimeout(() => {
        setCodeError(false);
        setCode('');
        setErrorMessage('');
        setShowEnterWithoutCode(true);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [codeError]);

  // useEffect(() => {
  //   if (isPreClose && !isCheckingAuth) {
  //     console.log({ isPreClose, isCheckingAuth });
  //     setIsOpen(false);
  //   }
  // }, [isCheckingAuth, isPreClose, setIsOpen]);
  // if (isLoading) {
  //   return (
  //     <div className="flex h-full w-full flex-col items-center justify-center gap-6">
  //       <Loader2 className="text-brand-primary size-10 animate-spin" />
  //     </div>
  //   );
  // }
  if (isLoading || isOpen) {
    return;
  }

  // Access code is required for everyone (even existing invited users)
  if (!isAccessCodeAuthorized && IS_PROD_ENV) {
    return (
      <AccessCodeForm onAccessGranted={() => setIsAccessCodeAuthorized(true)} />
    );
  }

  // Only show reflink form if not yet invited
  if (!isInvited) {
    return <ReflinkForm fetchInviteStatus={fetchInviteStatus} />;
  }

  // Both checks passed - user has access code AND is invited
  return null;

  return (
    <>
      {
        isAuthenticated ? (
          <div className="absolute z-50 flex h-full w-full flex-col items-center justify-center gap-6">
            <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]"></div>
            <div
              className={`relative flex ${step !== 0 ? 'h-[376px]' : 'h-[214px]'} border-white-200 bg-white-100-gradient w-[360px] flex-col items-center rounded-xl px-[17px] pt-[21px] pb-[19px] backdrop-blur-[50px]`}
            >
              <div className="relative flex w-full items-center justify-between">
                <button
                  className="size-5 cursor-pointer"
                  onClick={handleGoBack}
                >
                  <ArrowBackIcon />
                </button>
                <div className="text-center text-base text-slate-50">
                  {t('Enter Invite Code')}
                </div>
                <div className="w-4"></div>
                {/* {wallet?.solanaAddress && (
              <Tooltip
                trigger={
                  <Button
                    variant="icon"
                    className="ml-auto text-slate-500 transition-colors duration-200 hover:text-red-100"
                    onClick={disconnect}
                  >
                    <LogoutIcon className="size-4.5" />
                  </Button>
                }
              >
                Logout
              </Tooltip>
            )} */}
              </div>
              {step === 0 ? (
                <>
                  <div className="h-full">
                    <InputOTP
                      maxLength={6}
                      value={code}
                      onChange={handleChange}
                      className="w-full!"
                      pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
                      containerClassName="w-full pt-10 pb-[10px]"
                      spellCheck={false}
                      autoFocus
                      inputMode="text"
                    >
                      <InputOTPGroup className="flex w-full items-center justify-center gap-3">
                        {Array.from({ length: 6 }).map((_, index) => (
                          <InputOTPSlot
                            key={index}
                            index={index}
                            style={{
                              borderColor: codeError ? '#ef4466' : undefined,
                              borderWidth: codeError ? '2px' : undefined,
                            }}
                            className={cn(
                              'h-11.5 flex-[0_0_39px] rounded-lg text-2xl',
                              'border !bg-black/40',
                              codeError
                                ? 'border-red-100'
                                : 'border-dark-700 data-[active=true]:border-brand-primary',
                              'data-[active=true]:ring-0!',
                            )}
                          />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                    {errorMessage && (
                      <p className="pt-8 text-center text-sm text-red-100">
                        {errorMessage}
                      </p>
                    )}

                    {enableWithoutCode && showEnterWithoutCode && (
                      <p
                        className="text-blue flex cursor-pointer items-center justify-center gap-1 pt-8 text-center text-sm"
                        onClick={() =>
                          handleEnterWithoutCode(wallet?.solanaAddress ?? '')
                        }
                      >
                        {t('I don’t have a code')}{' '}
                        {isCheckingAuth && (
                          <Loader2 className="size-4 animate-spin" />
                        )}
                      </p>
                    )}
                  </div>
                  {/* <div className="text-sm text-slate-400">
                    Don’t have one?{' '}
                    <button
                      className="text-blue cursor-pointer"
                      onClick={handleRequestCode}
                    >
                      Request here
                    </button>
                  </div> */}
                </>
              ) : step === 1 ? (
                <Waiting />
              ) : (
                <Done handleDone={handleDone} />
              )}
            </div>
          </div>
        ) : null
        // <WalletConnectProvider>
        //   <Login isInvited={isInvited} />
        // </WalletConnectProvider>
      }
    </>
  );
};

export default InviteCode;
