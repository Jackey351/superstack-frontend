import React, { useEffect, useState } from 'react';
import { useConnect, useWalletStatus } from 'superstack-wallet-sdk';
import CloseIcon from '@/public/close.svg';
import { useTranslations } from 'next-intl';
import InputField from '../InputField';
import { Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { useRefLink } from '@/hooks/use-ref-link';
import Link from 'next/link';
import { useActiveWallet } from '@/context/wallet';

const ReflinkForm: React.FC<{
  fetchInviteStatus: (code?: string) => Promise<void>;
}> = ({ fetchInviteStatus }) => {
  const t = useTranslations();
  const { isAuthenticated } = useWalletStatus();
  const { disconnect } = useConnect();
  const [reflink, setReflink] = useState('');
  const [code, setCode] = useState('');
  const { isBindingReflink, bindReflinkData } = useRefLink();
  const { wallet } = useActiveWallet();

  const handleContinue = async (e?: React.FormEvent) => {
    e?.preventDefault();
    bindReflinkData(wallet?.solanaAddress ?? '', code, fetchInviteStatus);
  };

  useEffect(() => {
    let refCode = '';

    if (reflink.trim()) {
      // First check if it's just a code (alphanumeric only, no slashes or dots)
      const codeOnlyRegex = /^[a-zA-Z0-9]+$/;
      if (codeOnlyRegex.test(reflink.trim())) {
        refCode = reflink.trim();
      } else {
        // Handle URL formats
        const urlRegex =
          /^(?:(?:https?:\/\/)?(?:www\.)?)?([^\/]+)\/ref\/([a-zA-Z0-9]+)\/?$/;
        const match = reflink.match(urlRegex);

        if (match) {
          const [, domain, code] = match;
          // Check if the domain matches the current host (with or without www)
          const currentHost = window.location.host;
          const currentHostWithoutWww = currentHost.replace(/^www\./, '');
          const domainWithoutWww = domain.replace(/^www\./, '');

          if (domainWithoutWww === currentHostWithoutWww) {
            refCode = code;
          }
        }
      }
    }

    setCode(refCode);
  }, [reflink]);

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
                {t('Enter reflink')}
              </div>
              <button className="size-5 cursor-pointer" onClick={disconnect}>
                <CloseIcon />
              </button>
            </div>
            <form
              onSubmit={handleContinue}
              className="flex w-full flex-col items-center"
            >
              <InputField
                label={'Reflink...'}
                value={reflink}
                onChange={setReflink}
                showLableIfHasValue={false}
                error={reflink && !code ? t('Invalid reflink') : undefined}
                className="w-full pt-4.5 pb-4"
              />
              <Button
                type="submit"
                className="h-10 w-full rounded-[100px]"
                disabled={isBindingReflink || !reflink || !code}
              >
                {isBindingReflink && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                {t('Continue')}
              </Button>
              <div className="w-full pt-2.5 text-xs text-slate-500">
                {t('Is something wrong?')}{' '}
                <Link
                  href="https://t.me/superstack_xyz"
                  target="_blank"
                  className="underline underline-offset-2"
                >
                  {t('Contact us')}
                </Link>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default ReflinkForm;
