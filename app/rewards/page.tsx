/* eslint-disable @next/next/no-img-element */
'use client';

import { Card, CardContent } from '@/components/ui/card';
import SocialGraphIcon from '@/public/social_graph.svg';
import RefMobile from '@/public/ref_mobile.png';
import { useReferral } from '@/hooks/use-referral';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import ExternalLink from '@/public/external_link.svg';
// import { requestTelegramBindV2 } from '@/api/telegram';
import { useActiveWallet } from '@/context/wallet';
// import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import CopyIcon from '@/components/CopyIcon';
import ClaimSuccessDialog from './ClaimSuccessDialog';
import EditIcon from '@/public/edit.svg';
import CheckIcon from '@/public/check.svg';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

declare global {
  interface Window {
    onTelegramAuth?: (user: {
      id: number;
      first_name?: string;
      last_name?: string;
      username?: string;
      photo_url?: string;
      auth_date: number;
      hash: string;
    }) => void;
  }
}

export default function RewardsPage() {
  const t = useTranslations();
  const { wallet, connect } = useActiveWallet();
  const [referralUrlPrefix, setReferralUrlPrefix] = useState('');
  const [referralUrlSuffix, setReferralUrlSuffix] = useState('');
  const [isEdit, setIsEdit] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorType, setErrorType] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  // const [tgParams, setTgParams] = useState<{
  //   state: string;
  //   telegram_id: string;
  //   telegram_firstname: string;
  //   telegram_username: string;
  // }>();

  const {
    // isTGConneted,
    // telegramInfoData,
    // refetchTelegramInfo,
    createReflink,
    reflinkData,
    fetchReflinkLoading,
    refetchReflink,
    checkReflinkAvailability,
    claimReferralReward,
    // referralCode,
    // referralCodeLoading,
    referralStats,
  } = useReferral();

  const [showClaimSuccess, setShowClaimSuccess] = useState(false);
  const [claimedAmount, setClaimedAmount] = useState(0);

  // useEffect(() => {
  //   if (!tgParams || !wallet?.solanaAddress) {
  //     return;
  //   }

  //   requestTelegramBindV2({
  //     wallet_address: wallet.solanaAddress,
  //     state: tgParams.state,
  //     telegram_id: Number(tgParams.telegram_id),
  //   })
  //     .then(() => {
  //       refetchTelegramInfo();
  //     })
  //     .catch((error) => {
  //       if (error.response.data?.error) {
  //         toast.error(error.response.data?.error);
  //       }
  //     });
  // }, [refetchTelegramInfo, tgParams, wallet?.solanaAddress]);

  // useEffect(() => {
  //   if (typeof window === 'undefined') return;
  //   const params = new URLSearchParams(window.location.search);
  //   if (params.get('state') && params.get('telegram_id')) {
  //     setTgParams({
  //       state: params.get('state')!,
  //       telegram_id: params.get('telegram_id')!,
  //       telegram_firstname: params.get('telegram_firstname')!,
  //       telegram_username: params.get('telegram_username') || '',
  //     });
  //     const url = new URL(window.location.href);
  //     url.searchParams.delete('state');
  //     url.searchParams.delete('telegram_id');
  //     url.searchParams.delete('telegram_firstname');
  //     url.searchParams.delete('telegram_username');
  //     window.history.replaceState({}, '', url.pathname);
  //   } else {
  //     setTgParams(undefined);
  //   }
  // }, []);

  // useEffect(() => {
  //   if (
  //     isTGConneted ||
  //     !wallet?.solanaAddress ||
  //     isSessionLoading ||
  //     isSessionError
  //   )
  //     return;

  //   const initializeConnectTelegramButton = async () => {
  //     const script = document.createElement('script');
  //     script.id = 'telegram-login-script';
  //     script.async = true;
  //     script.src = 'https://telegram.org/js/telegram-widget.js?22';
  //     script.setAttribute('data-telegram-login', 'SuperstackTestBot');
  //     script.setAttribute('data-size', 'large');
  //     script.setAttribute('data-userpic', 'false');
  //     script.setAttribute('data-onauth', 'onTelegramAuth(user)');
  //     script.setAttribute('data-request-access', 'write');
  //     document.getElementById('telegram-login-container')?.appendChild(script);
  //     window.onTelegramAuth = async function (user: {
  //       id: number;
  //       first_name?: string;
  //       last_name?: string;
  //       username?: string;
  //       photo_url?: string;
  //       auth_date: number;
  //       hash: string;
  //     }) {
  //       await requestTelegramBind(user);
  //       refetchSession();
  //     };
  //   };

  //   initializeConnectTelegramButton();
  // }, [
  //   isTGConneted,
  //   wallet?.solanaAddress,
  //   isSessionLoading,
  //   isSessionError,
  //   refetchSession,
  // ]);

  // Modify onTelegramAuth callback, refetch session after successful binding

  useEffect(() => {
    if (!reflinkData || isLoading || fetchReflinkLoading) {
      return;
    }
    setReferralUrlSuffix(reflinkData.code ?? '');
  }, [reflinkData, isLoading, fetchReflinkLoading]);

  useEffect(() => {
    const handleResetState = () => {
      if (isLoading) {
        return;
      }
      setIsEdit(false);
      setReferralUrlSuffix(reflinkData?.code ?? '');
    };
    window.addEventListener('click', handleResetState);
    return () => {
      window.removeEventListener('click', handleResetState);
    };
  }, [reflinkData?.code, isLoading]);

  const handleInput = (e: { target: { value: string } }) => {
    const value = e.target.value;
    setReferralUrlSuffix(value);
    setErrorType(/^[A-Za-z0-9]+$/.test(value) ? -1 : 0);
  };

  const handleConfirm = async () => {
    if (reflinkData?.code === referralUrlSuffix) {
      setIsEdit(false);
      return;
    }
    if (errorType === -1 && wallet?.solanaAddress) {
      // updateReferralCode(referralUrlSuffix);
      try {
        setIsLoading(true);
        const res = await checkReflinkAvailability(referralUrlSuffix);
        if (res?.available) {
          await createReflink(wallet.solanaAddress, referralUrlSuffix);
          await refetchReflink();
        } else {
          setErrorType(1);
        }
      } catch (_e) {}
      setIsEdit(false);
      setIsLoading(false);
    }
  };

  const handleEdit = (e: React.MouseEvent<Element>) => {
    e.stopPropagation();
    if (!wallet?.solanaAddress) {
      connect();
      return;
    }
    setIsEdit(true);
  };

  useEffect(() => {
    if (!input?.current || !isEdit) {
      return;
    }
    input.current?.focus();
  }, [input, isEdit]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setReferralUrlPrefix(`${window.location.host}/ref/`);
    }
  }, []);

  const stats = [
    {
      label: t('Invites'),
      value: referralStats?.total_invites ?? 0,
      display: referralStats?.total_invites ?? 0,
    },
    // {
    //   label: t('Points'),
    //   value: Number(pointsSummary?.summary?.total_points ?? '0'),
    //   display: `${Number(
    //     pointsSummary?.summary?.total_points ?? '0',
    //   ).toLocaleString(undefined, {
    //     minimumFractionDigits: 2,
    //     maximumFractionDigits: 2,
    //   })}`,
    // },
    {
      label: t('Unclaimed Fees'),
      value: Number(referralStats?.unclaimed_rewards_usd ?? '0'),
      display: (
        <div className="flex gap-2">
          <div>{`$${Number(
            referralStats?.unclaimed_rewards_usd ?? '0',
          ).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}</div>
          {Number(referralStats?.unclaimed_rewards_usd ?? '0') > 0 && (
            <div
              className="text-brand-primary cursor-pointer rounded-md bg-[#0092FF1A] px-1.5 py-0.5 text-xs font-medium"
              onClick={async () => {
                const res = await claimReferralReward();
                if (res?.amount_claimed && res.amount_claimed > 0) {
                  // setShowClaimSuccess(true);
                  setClaimedAmount(res.amount_claimed);
                  toast.success(t('Claimed successfully'));
                }
              }}
            >
              {t('Claim')}
            </div>
          )}
        </div>
      ),
    },
    {
      label: t('Claimed Fees'),
      value: Number(referralStats?.claimed_rewards_usd ?? '0'),
      display: `$${Number(
        referralStats?.claimed_rewards_usd ?? '0',
      ).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-96px)] px-4 pt-4">
      <div className="mx-auto max-w-[800px]">
        <div className="flex items-center justify-between pb-[18px]">
          <h1 className="text-2xl">{t('Referral')}</h1>
          <a
            href="https://docs.superstack.xyz/getting-started/referrals"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="blue" className="h-8 rounded-lg">
              {t('Learn More')}
              <ExternalLink className="size-2.5" />
            </Button>
          </a>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 pb-[15px] sm:grid-cols-3">
          {stats.map((item) => (
            <Card
              key={item.label}
              className="border-white-200 bg-card-gradient rounded-xl border py-3"
            >
              <CardContent className="text-center">
                <div className="pb-1 text-xs text-slate-400">{item.label}</div>
                <div className={`flex items-center justify-center gap-2`}>
                  <span
                    className={`text-lg leading-5 ${item.value && item.value > 0 ? 'text-slate-50' : 'text-slate-500'}`}
                  >
                    {item.display}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Social Graph */}
        <Card className="border-white-200 bg-card-gradient min-h-[calc(100vh-260px)] justify-center rounded-xl border pt-0 md:gap-14 md:py-12">
          <CardContent>
            <div className="relative flex justify-center">
              <SocialGraphIcon className="hidden sm:!flex" />
              <img src={RefMobile.src} alt="" className="flex sm:!hidden" />
            </div>
          </CardContent>

          {/* Description and Referral Link */}
          <div className="text-center">
            <div className="text-md xs:w-[440px] mx-auto mb-4 text-slate-50">
              {t.rich('invite_rewards_description', {
                s1: (chunks) => (
                  <span className="text-green-100">{chunks}</span>
                ),
                s2: (chunks) => (
                  <span className="text-green-100">{chunks}</span>
                ),
                s3: (chunks) => (
                  <span className="text-green-100">{chunks}</span>
                ),
              })}
            </div>

            {/* {!isTGConneted && telegramInfoData && (
              <Link
                href={`https://t.me/${telegramInfoData.telegram_bot_username}?start==_`}
                target="_blank"
                rel="noreferrer noopener"
              >
                <button
                  className={`text-brand-primary mb-[32px] w-fit cursor-pointer rounded-md pt-5 underline underline-offset-5`}
                >
                  {t('Connect_Telegram')}
                </button>
              </Link>
            )} */}

            {/* {isTGConneted && fetchReflinkLoading && !reflinkData?.code && (
              <div className="h-[85px]"></div>
            )} */}
            {/* <div className="grid flex-1 grid-cols-[repeat(auto-fit,minmax(100px,1fr))] justify-items-center gap-x-[11px] gap-y-4 px-[42px]">
              {referralCode?.map((item) => (
                <div
                  key={item.code}
                  className={`group border-white-200 bg-white-300 flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 transition-all duration-200 ${
                    item.status !== 'active'
                      ? 'opacity-40'
                      : 'cursor-pointer hover:bg-white/8'
                  }`}
                  onClick={() =>
                    item.status === 'active' && handleCopyCode(item.code)
                  }
                >
                  <span className="text-sm">{item.code}</span>
                  <div className="flex items-center justify-center">
                    {item.status !== 'active' ? (
                      <div className={'size-4 [&_svg]:size-[14px]'}>
                        <Copy className="text-slate-500" />
                      </div>
                    ) : (
                      <div className="flex size-4 items-center justify-center">
                        {copiedCode === item.code ? (
                          <Check className="size-[14px] text-slate-400 transition-colors duration-200 group-hover:text-slate-50" />
                        ) : (
                          <Copy className="size-[14px] text-slate-400 transition-colors duration-200 group-hover:text-slate-50" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div> */}
            <div className="mx-auto w-fit">
              <div className="flex items-center justify-center gap-2 rounded-lg p-3">
                <div
                  className={`flex items-center gap-2 rounded-lg border bg-black/40 ${errorType !== -1 ? 'border-red-100' : 'border-white/8'} px-3 py-2`}
                >
                  <div className="flex items-center">
                    <span
                      className={isEdit ? 'text-slate-500' : 'text-slate-50'}
                    >
                      {referralUrlPrefix}
                    </span>
                    <input
                      ref={input}
                      value={referralUrlSuffix}
                      readOnly={!isEdit}
                      className="w-16 text-slate-50 outline-0"
                      onKeyDown={(e: { key: string }) => {
                        if (e.key === 'Enter' && errorType === -1) {
                          handleConfirm();
                        }
                      }}
                      onFocus={(e) => {
                        const val = e.target.value;
                        e.target.value = '';
                        e.target.value = val;
                      }}
                      onChange={handleInput}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  {isLoading ? (
                    <Loader2
                      className={`text-brand-primary size-4 animate-spin`}
                    />
                  ) : isEdit ? (
                    <CheckIcon
                      onClick={handleConfirm}
                      className={`text-brand-primary w-4 ${errorType !== -1 ? 'opacity-50' : 'cursor-pointer'}`}
                    />
                  ) : (
                    <EditIcon
                      onClick={handleEdit}
                      className="text-brand-primary w-4 cursor-pointer"
                    />
                  )}
                </div>
                <div
                  className={cn(
                    'rounded-lg border border-white/2 bg-white/5',
                    !isEdit &&
                      'transition-colors duration-200 hover:bg-white/8',
                    isEdit && 'pointer-events-none',
                  )}
                >
                  <CopyIcon
                    value={`${referralUrlPrefix}${referralUrlSuffix}`}
                    className="!size-auto p-3"
                    iconClassName={cn(
                      '!size-[18px]',
                      isEdit ? 'text-slate-500' : 'text-slate-50',
                    )}
                  />
                </div>
              </div>
              <div className={errorType === -1 ? 'invisible h-4' : ''}>
                <div
                  className={cn(
                    'pl-6 text-left leading-4 text-red-100',
                    errorType !== 0 && 'invisible h-0',
                  )}
                >
                  {t('Only letters and numbers allowed')}
                </div>
                <div
                  className={cn(
                    'px-7 text-left leading-4 text-red-100',
                    errorType !== 1 && 'invisible h-0',
                  )}
                >
                  {t('Code have been used')}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <ClaimSuccessDialog
        open={showClaimSuccess}
        onOpenChange={setShowClaimSuccess}
        claimedAmount={claimedAmount}
      />
    </div>
  );
}
