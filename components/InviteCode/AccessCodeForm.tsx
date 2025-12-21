import React, { useState } from 'react';
import { useConnect, useWalletStatus } from 'superstack-wallet-sdk';
import CloseIcon from '@/public/close.svg';
import { useTranslations } from 'next-intl';
import InputField from '../InputField';
import { Button } from '../ui/button';
import { bindAccessCode } from '@/api/auth';
import { toast } from 'sonner';
import Link from 'next/link';
import { useActiveWallet } from '@/context/wallet';

const AccessCodeForm: React.FC<{
  onAccessGranted: () => void;
}> = ({ onAccessGranted }) => {
  const t = useTranslations();
  const { isAuthenticated } = useWalletStatus();
  const { disconnect } = useConnect();
  const { wallet } = useActiveWallet();
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const handleContinue = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!wallet?.solanaAddress) {
      setError('Wallet address not found');
      return;
    }

    setIsChecking(true);
    setError('');

    try {
      const res = await bindAccessCode({
        code: accessCode.trim(),
        wallet_address: wallet.solanaAddress,
      });

      if (res.success) {
        onAccessGranted();
      } else {
        setError(res.message || 'Invalid access code. Please try again.');
        setAccessCode('');
      }
    } catch (err) {
      const errorMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to verify access code';
      setError(errorMessage);
      setAccessCode('');
      toast.error(errorMessage);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <>
      {isAuthenticated ? (
        <div className="absolute z-50 flex h-full w-full flex-col items-center justify-center gap-6">
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]"></div>
          <div
            className={`border-white-200 bg-white-100-gradient relative flex w-[360px] flex-col items-center rounded-xl px-[17px] pt-[21px] pb-[19px] backdrop-blur-[50px]`}
          >
            <div className="flex w-[360px] items-center justify-between px-5">
              <div className="text-left text-base text-slate-50">
                🚧 {t('Superstack is upgrading')}
              </div>
              <button className="size-5 cursor-pointer" onClick={disconnect}>
                <CloseIcon />
              </button>
            </div>
            <form
              onSubmit={handleContinue}
              className="flex w-full flex-col items-center"
            >
              <div className="w-full pt-2 text-left text-sm text-slate-400">
                {t('upgrading_tip_part1')}{' '}
                <Link
                  href="https://t.me/superstack_xyz"
                  target="_blank"
                  className="text-brand-primary underline underline-offset-2"
                >
                  {t('contact us')}
                </Link>{' '}
                {t('upgrading_tip_part2')}
              </div>
              <InputField
                label={'Access code...'}
                value={accessCode}
                onChange={(value) => {
                  setAccessCode(value);
                  setError('');
                }}
                showLableIfHasValue={false}
                error={error}
                className="w-full pt-4.5 pb-4"
              />
              <Button
                type="submit"
                className="h-10 w-full rounded-[100px]"
                disabled={isChecking || !accessCode.trim()}
              >
                {t('Continue')}
              </Button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default AccessCodeForm;
