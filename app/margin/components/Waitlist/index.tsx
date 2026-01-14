import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import IconCelebration from '@/public/celebration.svg';
import IconError from '@/public/error2.svg';
import { useReferral } from '@/hooks/use-referral';
import EditIcon from '@/public/edit.svg';
import CheckIcon from '@/public/check.svg';
import { cn, formatAddress } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import CopyIcon from '@/components/CopyIcon';
import Copy from '@/public/content_copy.svg';
import { useTranslations } from 'next-intl';
import { useActiveWallet } from '@/context/wallet';
import { toast } from 'sonner';
import { useAtom } from 'jotai';
// import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
// import { useWalletConnectContext } from '@/components/WalletConnect/context';
// import { useAccount, useDisconnect } from 'wagmi';
// import { phantomEVMAddressAtom } from '@/components/WalletConnect/useLoginWallets';
import { createOrUpdateWaitlist } from '@/api/waitlist';
import ConnectWalletDialog from './ConnectWalletDialog';
import { useConnectWalletContext } from './ConnectWalletContext';
import { useDisconnect } from 'wagmi';
import { WaitlistStepAtom, WaitlistFormAtom, steps } from '@/context/waitlist';

export default function Waitlist() {
  const [step, setStep] = useAtom(WaitlistStepAtom);

  // Use a single atom to persist the entire form
  const [waitlistForm, setWaitlistForm] = useAtom(WaitlistFormAtom);
  // const [tgParams, setTgParams] = useState<{
  //   state: string;
  //   telegram_id: string;
  //   telegram_firstname: string;
  //   telegram_username: string;
  // }>();

  const [errorType, setErrorType] = useState(-1);
  const [isEdit, setIsEdit] = useState(false);
  const [referralUrlPrefix, setReferralUrlPrefix] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const [referralUrlSuffix, setReferralUrlSuffix] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { wallet, connect } = useActiveWallet();
  const t = useTranslations();
  const { disconnect } = useDisconnect();
  const { setIsOpen } = useConnectWalletContext();

  const handleDisconnect = useCallback(() => {
    setWaitlistForm((p) => ({ ...p, evmAddress: undefined }));
    disconnect();
    setIsOpen(false);
  }, [disconnect, setIsOpen, setWaitlistForm]);

  const onConnectSuccess = ({ address }: { address: string }) => {
    setWaitlistForm((p) => ({ ...p, evmAddress: address }));
    toast.success(`${formatAddress(address, 6, 4)} ${t('connected')}`);
  };

  useEffect(() => {
    if (!input?.current || !isEdit) {
      return;
    }
    input.current?.focus();
  }, [input, isEdit]);

  // useEffect(() => {
  //   return () => {
  //     if (waitlistForm.evmAddress) {
  //       handleDisconnect();
  //     }
  //   };
  // }, [waitlistForm.evmAddress, handleDisconnect]);

  const next = async () => {
    if (step === 4) {
      try {
        await createOrUpdateWaitlist(wallet?.ethereumAddress ?? '', {
          feature: 'cross_margin',
          bind_wallet: waitlistForm.evmAddress,
          // bind_telegram: telegramInfoData?.telegram_user?.username,
          bind_telegram: waitlistForm?.tgUsername,
          form_data: [
            ['portfolioSize', waitlistForm.portfolioSize!],
            ['ltv', waitlistForm.ltv!],
            ['assets', waitlistForm.assets!],
            // ['amount', waitlistForm.amount!],
          ],
        });

        setStep((s) => Math.min(s + 1, steps.length - 1));
      } catch (_error) {
        toast.error('Failed to sumbit');
      }
    } else {
      setStep((s) => Math.min(s + 1, steps.length - 1));
    }
  };

  const back = () => {
    setStep((s) => Math.max(s - 1, 0));
  };

  const {
    // isTGConneted,
    telegramInfoData,
    fetchReflinkLoading,
    // refetchTelegramInfo,
    createReflink,
    reflinkData,
    refetchReflink,
    checkReflinkAvailability,
  } = useReferral();

  const handleInput = (e: { target: { value: string } }) => {
    const value = e.target.value;
    setReferralUrlSuffix(value);
    setErrorType(/^[A-Za-z0-9]+$/.test(value) ? -1 : 0);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!wallet?.solanaAddress) {
      connect();
      return;
    }
    setIsEdit(true);
  };

  const handleConfirm = async () => {
    if (reflinkData?.code === referralUrlSuffix) {
      setIsEdit(false);
      return;
    }
    if (errorType === -1 && wallet?.solanaAddress) {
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

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setReferralUrlPrefix(`${window.location.host}/ref/`);
    }
  }, []);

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
  //       if (error.response?.data?.error) {
  //         toast.error(error.response.data.error);
  //       }
  //     })
  //     .finally(() => {
  //       setTgParams(undefined);
  //     });
  // }, [refetchTelegramInfo, tgParams, wallet?.solanaAddress, setWaitlistForm]);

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
  //   }
  // }, [setWaitlistForm]);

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

  return (
    <div className="flex h-full items-center">
      <div className="mx-4 w-[500px] sm:mx-auto">
        <div className="mb-[14px]">
          <h1 className="text-2xl font-medium text-slate-100">{t('Margin')}</h1>
          <p className="mt-2 text-base text-slate-500">{t('credit_bio')}</p>
        </div>

        {/* Card */}
        <motion.div
          layout
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          className="bg-card-gradient mx-auto w-full rounded-2xl border border-white/5 p-5 shadow-2xl backdrop-blur-[5px]"
        >
          <AnimatePresence mode="wait" initial={false}>
            {step === 0 && (
              <motion.div
                key="s0"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h3 className="text-slate-50">{t('Connect Wallet')}</h3>
                <p className="mt-2 text-sm text-slate-400">
                  {t(`connect_wallet_tip`)}
                </p>

                <div className="mt-4 flex items-center gap-4">
                  {!waitlistForm.evmAddress && (
                    <ConnectWalletDialog
                      showConnectButton
                      onConnectSuccess={onConnectSuccess}
                    />
                  )}
                  {waitlistForm.evmAddress && (
                    <div className="flex items-center gap-1 text-sm">
                      <span className="text-slate-500">{t('Connected:')} </span>
                      {formatAddress(waitlistForm.evmAddress ?? '', 6, 4)}
                      <IconError
                        className="ml-1 cursor-pointer"
                        onClick={handleDisconnect}
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="s1"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h3 className="text-slate-50">
                  {t(
                    'Expected amount you would like to borrow via portfolio margin:',
                  )}
                </h3>
                <div className="mt-4 grid gap-3 text-sm text-slate-300">
                  {[
                    '$0 - $250K',
                    '$250K - $2M',
                    '$2M - $10M',
                    '$10M - $50M',
                    '>$50M',
                  ].map((label) => (
                    <label
                      key={label}
                      className="flex cursor-pointer items-center gap-3"
                    >
                      <input
                        type="radio"
                        name="portfolio"
                        checked={waitlistForm.portfolioSize === label}
                        onChange={() =>
                          setWaitlistForm((p) => ({
                            ...p,
                            portfolioSize: label,
                          }))
                        }
                        className="checked:border-brand-primary checked:bg-brand-primary size-3 appearance-none rounded-full border border-white/20"
                      />
                      <span className="text-base text-slate-50">{label}</span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="s2"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h3 className="text-slate-50">
                  {t('Expected/desired loan-to-value ratio')}
                </h3>
                <div className="mt-4 grid gap-3 text-sm text-slate-300">
                  {['0-50%', '50-100%', '100-200%', '200-400%', '>400%'].map(
                    (label) => (
                      <label
                        key={label}
                        className="flex cursor-pointer items-center gap-3"
                      >
                        <input
                          type="radio"
                          name="ltv"
                          checked={waitlistForm.ltv === label}
                          onChange={() =>
                            setWaitlistForm((p) => ({ ...p, ltv: label }))
                          }
                          className="checked:border-brand-primary checked:bg-brand-primary size-3 appearance-none rounded-full border border-white/20"
                        />
                        <span className="text-base text-slate-50">{label}</span>
                      </label>
                    ),
                  )}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="s3"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h3 className="text-slate-50">
                  {t(`Assets you interested in using as margin`)}
                </h3>
                <input
                  value={waitlistForm.assets ?? ''}
                  onChange={(e) =>
                    setWaitlistForm((p) => ({ ...p, assets: e.target.value }))
                  }
                  placeholder={`${t('e_dot_g_dot')} BTC, ETH`}
                  className="mt-3 w-full rounded-lg border border-white/8 bg-black/40 p-3 text-base text-slate-50 outline-0 transition-colors duration-200 placeholder:text-slate-500 focus-visible:border-white/25 active:border-white/25"
                />
              </motion.div>
            )}

            {/* {step === 4 && (
              <motion.div
                key="s4"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h3 className="text-slate-50">
                  {t(
                    `Expected amount you would like to borrow via portfolio margin`,
                  )}
                </h3>
                <div className="relative mt-3 flex items-center">
                  <div className="absolute left-4 text-slate-500">$</div>
                  <input
                    type="number"
                    value={waitlistForm.amount ?? ''}
                    onChange={(e) =>
                      setWaitlistForm((p) => ({ ...p, amount: e.target.value }))
                    }
                    className="w-full appearance-none rounded-lg border border-white/8 bg-black/40 p-3 pl-8 text-base text-slate-50 outline-0 transition-colors duration-200 placeholder:text-slate-500 focus-visible:border-white/25 active:border-white/25 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                </div>{' '}
              </motion.div>
            )} */}

            {step === 4 && (
              <motion.div
                key="s4"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h3 className="text-base text-slate-50">
                  Telegram{' '}
                  <span className="text-slate-500">({t('Optional')})</span>
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  {t(`We'll notify you once you're off the waitlist`)}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="absolute left-8 text-slate-500">@</div>
                  <input
                    value={waitlistForm?.tgUsername ?? ''}
                    onChange={(e) =>
                      setWaitlistForm((p) => ({
                        ...p,
                        tgUsername: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-white/8 bg-black/40 p-3 pl-8 text-base text-slate-50 outline-0 transition-colors duration-200 placeholder:text-slate-500 focus-visible:border-white/25 active:border-white/25"
                  />
                  {/* {isTGConneted && (
                    <div className="flex items-center gap-1 text-sm">
                      <span className="text-slate-500">{t(`Connected:`)}</span>
                      <span className="text-sm">
                        @{telegramInfoData?.telegram_user?.username}
                      </span>
                    </div>
                  )}

                  {!isTGConneted && telegramInfoData && (
                    <Link
                      href={`https://t.me/${telegramInfoData.telegram_bot_username}?start=credit-bind`}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      <button className="bg-brand-primary/75 hover:bg-brand-primary/90 h-9 cursor-pointer rounded-md px-3 text-[15px] font-medium transition-colors duration-200">
                        {t(`Connect`)}
                      </button>
                    </Link>
                  )} */}
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                key="s6"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <IconCelebration />
                <div className="pt-4">
                  <h3 className="text-lg text-slate-50">
                    {t('You’re on the waitlist!')}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {t(`waitlist_tip`)}
                  </p>
                </div>
                <div className="-mb-3 w-fit">
                  <div className="flex items-center justify-center gap-2 rounded-lg pt-4">
                    <div
                      className={`flex items-center gap-2 rounded-lg border bg-black/40 ${errorType !== -1 ? 'border-red-100' : 'border-white/8'} px-3 py-2`}
                    >
                      <div className="flex items-center">
                        <span
                          className={
                            isEdit ? 'text-slate-500' : 'text-slate-50'
                          }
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
                    <div className="flex items-center justify-center rounded-lg border border-white/2 bg-white/5 p-3">
                      {isEdit ? (
                        <div className={'size-4 [&_svg]:size-[18px]'}>
                          <Copy className="text-slate-500" />
                        </div>
                      ) : (
                        <CopyIcon
                          value={`${referralUrlPrefix}${referralUrlSuffix}`}
                          className="text-slate-50 [&_svg]:size-[18px]"
                        />
                      )}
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
                        'pt-1 pl-3 text-left leading-4 text-red-100',
                        errorType !== 1 && 'invisible h-0',
                      )}
                    >
                      {t('Code have been used')}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {step !== 5 && (
            <div className="mt-7">
              <div className="h-3 w-full overflow-hidden rounded-full">
                <div className="flex h-full items-center gap-2 px-1">
                  <div className="flex flex-1 items-center gap-2">
                    {Array.from({ length: 5 }).map((_, i) => {
                      const active = i <= step;
                      return (
                        <div
                          key={i}
                          className={`relative h-1 w-full rounded-full ${active ? 'bg-slate-200' : 'bg-white/8'}`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step !== 5 && (
            <div className="mt-2">
              <div className="flex items-center justify-between gap-3">
                {step > 0 && (
                  <button
                    onClick={back}
                    disabled={step === 0}
                    className="border-white-100 bg-white-300 h-10 w-full cursor-pointer rounded-full border px-4 text-sm text-slate-200 transition-colors duration-200 hover:bg-white/8 disabled:opacity-50"
                  >
                    {t(`Back`)}
                  </button>
                )}

                <div className="w-full">
                  {step < steps.length - 1 ? (
                    <button
                      onClick={next}
                      disabled={isNextDisabled({
                        step,
                        connectedWallet: waitlistForm.evmAddress,
                        portfolioSize: waitlistForm.portfolioSize,
                        ltv: waitlistForm.ltv,
                        assets: waitlistForm.assets,
                        amount: waitlistForm.amount,
                        telegram: telegramInfoData?.telegram_user?.username,
                      })}
                      className="bg-brand-primary/75 enabled:hover:bg-brand-primary/90 h-10 w-full rounded-full px-6 text-sm font-medium transition-colors duration-200 enabled:cursor-pointer disabled:opacity-50"
                    >
                      {t(step === steps.length - 2 ? 'Submit' : 'Next')}
                    </button>
                  ) : (
                    <button className="bg-brand-primary/75 hover:bg-brand-primary/90 h-10 w-full rounded-full px-6 text-sm font-medium transition-colors duration-200">
                      {t('Done')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function isNextDisabled(state: any) {
  const {
    step,
    connectedWallet,
    portfolioSize,
    ltv,
    assets,
    // amount,
    // telegram,
  } = state;
  switch (step) {
    case 0:
      return !connectedWallet;
    case 1:
      return !portfolioSize;
    case 2:
      return !ltv;
    case 3:
      return !assets || assets.trim().length === 0;
    // case 4:
    //   return !amount || amount.trim().length === 0;
    // case 5:
    //   return !telegram || telegram.trim().length === 0;
    default:
      return false;
  }
}
