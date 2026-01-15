import { useTranslations } from 'next-intl';
import { Storage, useLoginModal } from 'superstack-wallet-sdk';
import { useWalletConnectContext } from '@/components/WalletConnect/context';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import GoogleIcon from '@/components/WalletConnect/icon/google.webp';
import { ArrowRight, Mail } from 'lucide-react';
import {
  defaultValues,
  formSchema,
  isValidEmail,
} from '@/components/WalletConnect/routes/home/formSchema';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import z from 'zod';
import EmailOrPhoneVerify from './EmailOrPhoneVerify';
import { useBindAccountContext } from '../../context/BindAccountProvider';

const ConnectEmail = () => {
  const t = useTranslations();
  const { client, loginFinishCallback, handleClose } =
    useWalletConnectContext();
  const [state, setState] = useState({ email: '' });
  const { isEmailVerify, setIsEmailVerify } = useBindAccountContext();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  const emailValue = form.watch('emailOrPhone');

  const { onOauthLogin } = useLoginModal({
    client: client!,
    isOpen: true,
    onClose: handleClose,
    onLogin: loginFinishCallback,
    isLoading: false,
  });

  const handleGoogleLogin = useCallback(() => {
    Storage.saveIsGoogleAuthBind(true);
    onOauthLogin('google');
  }, [onOauthLogin]);

  const handleEmailSubmit = useCallback(() => {
    const email = form.getValues('emailOrPhone');
    if (email) {
      // navigate('/email-verify', { state: { email } });
      setIsEmailVerify(true);
      setState({ email });
    }
  }, [form, setIsEmailVerify]);

  return (
    <div>
      {isEmailVerify ? (
        <EmailOrPhoneVerify
          state={state}
          handleBack={() => setIsEmailVerify(false)}
        />
      ) : (
        <div className="m-auto w-[calc(100%-32px)] py-4">
          <Button
            variant="secondary"
            className="group focus-visible:border-white-200 4 relative flex h-12 w-full flex-[0_0_48px] cursor-pointer items-center justify-start gap-3 rounded-xl px-4 py-0! text-base focus-visible:ring-0"
            onClick={handleGoogleLogin}
          >
            <Image src={GoogleIcon} alt="Google" width={20} height={20} />
            Google
            <ArrowRight className="text-brand-primary absolute top-1/2 right-4 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
          </Button>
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
                              isValidEmail(emailValue)
                                ? 'text-brand-primary'
                                : ''
                            } size-5`}
                          />
                        </Button>
                      </div>
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </Form>
        </div>
      )}
    </div>
  );
};

export default ConnectEmail;
