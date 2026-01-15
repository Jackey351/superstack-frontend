import React, { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Superstack from '@/public/superstack.svg';
import {
  formSchema,
  defaultValues,
  isValidEmail,
  isValidPhone,
} from './formSchema';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
// import PasskeyIcon from '../../icon/passkey.svg';
import GoogleIcon from '../../icon/google.webp';
import WalletIcon from '@/public/wallet.svg';

import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useNavigate } from 'react-router';
import { useLoginModal, LoginType } from 'superstack-wallet-sdk';
import { useWalletConnectContext } from '../../context';
import { ArrowRight, Loader2, Mail, Phone } from 'lucide-react';
import { useLoginWallets } from '../../useLoginWallets';
import { useTranslations } from 'next-intl';

const Home = () => {
  const { client, loginFinishCallback, handleClose } =
    useWalletConnectContext();
  const navigate = useNavigate();
  const t = useTranslations();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  // const { isInitialized, isAuthenticated } = useWalletStatus();
  // const { connect } = useConnect();

  // useEffect(() => {
  //   if (!client && isInitialized && !isAuthenticated) {
  //     connect();
  //   }
  // }, [client, isInitialized, isAuthenticated]);

  const { onOauthLogin } = useLoginModal({
    client: client!,
    isOpen: true,
    onClose: handleClose,
    onLogin: loginFinishCallback,
    isLoading: false,
  });
  const {
    handleWalletConnect,
    recentLoginWalletOption,
    loginIng,
    selectedWalletName,
  } = useLoginWallets();

  const handleEmailSubmit = useCallback(() => {
    const email = form.getValues('emailOrPhone');
    if (email) {
      navigate('/email-verify', { state: { email } });
    }
  }, [navigate, form]);

  const handlePhoneSubmit = useCallback(() => {
    const countryCode = form.getValues('countryCode');
    const phoneNumber = form.getValues('phoneNumber');
    if (countryCode && phoneNumber) {
      navigate('/email-verify', {
        state: { phone: `+${countryCode}${phoneNumber}` },
      });
    }
  }, [navigate, form]);

  const handleGoogleLogin = useCallback(() => {
    onOauthLogin('google');
  }, [onOauthLogin]);

  // Watch form values for validation
  const emailValue = form.watch('emailOrPhone');
  const countryCodeValue = form.watch('countryCode');
  const phoneNumberValue = form.watch('phoneNumber');

  return (
    <div
      className={cn('flex w-full flex-col items-center overflow-y-auto p-4')}
    >
      <Superstack className="mt-3 mb-6 ml-1 h-[14px] w-auto" />
      <div className="flex w-full flex-col gap-2">
        {recentLoginWalletOption && (
          <Button
            variant="secondary"
            className="group focus-visible:border-white-200 relative flex flex-[0_0_48px] items-center justify-start gap-3 rounded-xl px-4 py-0! text-base focus-visible:ring-0"
            onClick={() =>
              handleWalletConnect(recentLoginWalletOption.name as LoginType)
            }
            disabled={recentLoginWalletOption.uninstalled}
          >
            {recentLoginWalletOption.icon}
            {recentLoginWalletOption.label}
            {!(
              loginIng && selectedWalletName === recentLoginWalletOption.name
            ) && (
              <span className="ml-auto text-xs text-slate-500 group-hover:opacity-0">
                {t('Recently Used')}
              </span>
            )}
            {recentLoginWalletOption.uninstalled ? (
              <span className="ml-auto text-xs text-slate-500">
                {t('Not Installed')}
              </span>
            ) : loginIng &&
              selectedWalletName === recentLoginWalletOption.name ? (
              <Loader2 className="text-brand-primary absolute top-1/2 right-4 size-5 -translate-y-1/2 animate-spin" />
            ) : (
              <ArrowRight className="text-brand-primary absolute top-1/2 right-4 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
            )}
          </Button>
        )}

        {/* <Button
           variant="secondary"
            className="flex justify-start items-center gap-2 px-4.5 py-0! flex-[0_0_48px] rounded-md bg-dark-900! border-dark-800! text-base font-mono"
          >
            <PasskeyIcon />
            Passkey
          </Button> */}
        <Button
          variant="secondary"
          className="group focus-visible:border-white-200 relative flex flex-[0_0_48px] items-center justify-start gap-3 rounded-xl px-4 py-0! text-base focus-visible:ring-0"
          onClick={() => {
            navigate('/crypto-wallets');
          }}
        >
          <WalletIcon className="size-5" />
          {t('Crypto Wallets')}
          <ArrowRight className="text-brand-primary absolute top-1/2 right-4 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
        </Button>

        <Button
          variant="secondary"
          className="group focus-visible:border-white-200 relative flex flex-[0_0_48px] items-center justify-start gap-3 rounded-xl px-4 py-0! text-base focus-visible:ring-0"
          onClick={handleGoogleLogin}
        >
          <Image src={GoogleIcon} alt="Google" width={20} height={20} />
          Google
          <ArrowRight className="text-brand-primary absolute top-1/2 right-4 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
        </Button>
      </div>
      <Form {...form}>
        <div className="mt-2 flex w-full flex-col gap-2">
          <FormField
            control={form.control}
            name="emailOrPhone"
            render={({ field }) => (
              <FormItem className="border-white-400 focus-within:border-brand-primary/75 w-full rounded-xl border bg-black/40 px-3 transition-colors duration-200">
                <FormControl>
                  <div className="flex items-center gap-3.5">
                    <Mail className="size-5 shrink-0 text-slate-500" />
                    <input
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && isValidEmail(emailValue)) {
                          handleEmailSubmit();
                        }
                      }}
                      placeholder={t('Email')}
                      className="h-12 w-full bg-transparent outline-none placeholder:text-slate-500 focus-within:ring-0 focus:outline-none"
                    />
                    <Button
                      variant="icon"
                      disabled={!isValidEmail(emailValue)}
                      onClick={handleEmailSubmit}
                      type="button"
                    >
                      <ArrowRight
                        className={`${
                          isValidEmail(emailValue) ? 'text-brand-primary' : ''
                        } size-5`}
                      />
                    </Button>
                  </div>
                </FormControl>
              </FormItem>
            )}
          />
          <FormItem className="flex w-full items-center gap-2">
            <FormField
              control={form.control}
              name="countryCode"
              render={({ field }) => (
                <FormControl>
                  <div className="border-white-400 focus-within:border-brand-primary/75 flex items-center rounded-xl border bg-black/40 pl-3 transition-colors duration-200">
                    <span className="text-slate-400">+</span>
                    <input
                      {...field}
                      type="tel"
                      name="tel-country-code"
                      autoComplete="tel-country-code"
                      onChange={(e) => {
                        // Only allow digits
                        const value = e.target.value.replace(/\D/g, '');
                        field.onChange(value);
                      }}
                      placeholder="1"
                      className="h-12 w-10 pl-2 outline-none focus-within:ring-0 focus:outline-none"
                    />
                  </div>
                </FormControl>
              )}
            />
            <div className="border-white-400 focus-within:border-brand-primary/75 flex min-w-0 flex-1 items-center gap-3 rounded-xl border bg-black/40 px-3 transition-colors duration-200">
              <Phone className="size-4 shrink-0 text-slate-500" />
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormControl>
                    <input
                      {...field}
                      type="tel"
                      name="tel-national"
                      autoComplete="tel-national"
                      onChange={(e) => {
                        // Only allow digits
                        const value = e.target.value.replace(/\D/g, '');
                        field.onChange(value);
                      }}
                      onKeyDown={(e) => {
                        if (
                          e.key === 'Enter' &&
                          isValidPhone(countryCodeValue, phoneNumberValue)
                        ) {
                          handlePhoneSubmit();
                        }
                      }}
                      placeholder={t('Phone Number')}
                      className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-500 focus-within:ring-0 focus:outline-none"
                    />
                  </FormControl>
                )}
              />
              <Button
                variant="icon"
                disabled={!isValidPhone(countryCodeValue, phoneNumberValue)}
                onClick={handlePhoneSubmit}
                type="button"
              >
                <ArrowRight
                  className={`${
                    isValidPhone(countryCodeValue, phoneNumberValue)
                      ? 'text-brand-primary'
                      : ''
                  } size-5`}
                />
              </Button>
            </div>
          </FormItem>
        </div>
      </Form>
    </div>
  );
};

export default Home;
