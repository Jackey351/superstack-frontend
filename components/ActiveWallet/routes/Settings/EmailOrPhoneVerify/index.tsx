import { ArrowLeft, Loader2 } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { formSchema, defaultValues } from './formSchema';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import Countdown from 'react-countdown';
import { useLoginModal } from 'superstack-wallet-sdk';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useWalletConnectContext } from '@/components/WalletConnect/context';
import { useBindAccountContext } from '@/components/ActiveWallet/context/BindAccountProvider';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

const EmailOrPhoneVerify = ({
  state,
  handleBack,
}: {
  state: { email?: string; phone?: string };
  handleBack: () => void;
}) => {
  const { client, loginFinishCallback, handleClose } =
    useWalletConnectContext();
  const t = useTranslations();
  const [lastSentTime, setLastSentTime] = useState<number | null>(null);
  const { email, phone } = state;
  const [codeError, setCodeError] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  const emailSentRef = useRef(false);
  const phoneSentRef = useRef(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const { setIsOpen } = useBindAccountContext();

  const {
    handleSendVerificationCode,
    sendingCode,
    verifyingCode,
    handleSendPhoneVerificationCode,
  } = useLoginModal({
    client: client!,
    isOpen: true,
    onClose: handleClose,
    onLogin: loginFinishCallback,
    isLoading: false,
  });

  useEffect(() => {
    const originalAlert = window.alert;
    window.alert = () => {};

    return () => {
      window.alert = originalAlert;
    };
  }, []);

  const handleResendCode = useCallback(() => {
    setLastSentTime(Date.now());
    if (email) {
      handleSendVerificationCode(email)
        .then(() => {
          setLastSentTime(Date.now());
        })
        .catch((e) => {
          console.log({ e });
        });
    } else if (phone) {
      handleSendPhoneVerificationCode(phone).then(() => {
        setLastSentTime(Date.now());
      });
    }
  }, [
    email,
    phone,
    handleSendVerificationCode,
    handleSendPhoneVerificationCode,
  ]);

  useEffect(() => {
    if (codeError) {
      const timer = setTimeout(() => {
        setCodeError(false);
        form.reset();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [codeError, form]);

  const handleChange = useCallback(
    async (value: string) => {
      if (value.length < 6) {
        setCodeError(false);
        return;
      }

      if (value.length === 6) {
        let errorDetected = false;

        const originalConsoleError = console.error;
        console.error = function (...args) {
          originalConsoleError.apply(console, args);

          if (
            args[0] === 'Failed to verify code' ||
            (typeof args[0] === 'object' &&
              args[0]?.message === 'Request failed with status code 400')
          ) {
            errorDetected = true;

            setTimeout(() => {
              setCodeError(true);
            }, 100);
          }
        };

        try {
          if (email) {
            try {
              await client?.bind('Email', {
                email,
                code: value,
              });
              setIsOpen(false);
              toast.success(`${email} ${t('connected')}`);
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (error: any) {
              if (
                error.response.data.error ===
                'This social account has already been bound to another user'
              ) {
                toast.error(`${email} ${t('is linked to another account')}`);
              } else {
                toast.error(`${error.response.data.error}`);
              }
            }
            // await handleCodeSubmit(value, email);
          } else if (phone) {
            try {
              await client?.bind('Phone', {
                phone,
                code: value,
              });
              setIsOpen(false);
              toast.success(`${phone} ${t('connected')}`);
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (error: any) {
              if (
                error.response.data.error ===
                'This social account has already been bound to another user'
              ) {
                toast.error(`${phone} ${t('is linked to another account')}`);
              } else {
                toast.error(`${error.response.data.error}`);
              }
            }
            // await handlePhoneCodeSubmit(value, phone);
          }
          if (!errorDetected) {
            setCodeError(false);
          }
        } catch (e) {
          console.error(e);
          errorDetected = true;
          setCodeError(true);
        } finally {
          console.error = originalConsoleError;

          if (errorDetected) {
            setTimeout(() => {
              setCodeError(true);
            }, 200);
          }
        }
      }
    },
    [email, phone, client, setIsOpen, t],
  );

  useEffect(() => {
    if (email && !emailSentRef.current) {
      emailSentRef.current = true;
      handleSendVerificationCode(email).then(() => {
        setLastSentTime(Date.now());
        setInitialLoading(false);
      });
    } else if (phone && !phoneSentRef.current) {
      phoneSentRef.current = true;
      handleSendPhoneVerificationCode(phone).then(() => {
        setLastSentTime(Date.now());
        setInitialLoading(false);
      });
    }
  }, [
    email,
    phone,
    handleSendVerificationCode,
    handleSendPhoneVerificationCode,
  ]);

  return (
    <div className="flex h-[234px] w-full flex-col items-center p-4">
      <div className="relative mb-2 flex w-full items-center justify-center gap-2">
        <div onClick={() => handleBack()} className="absolute left-0">
          <ArrowLeft className="size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
        </div>
        <span>{t('Verification Code')}</span>
      </div>

      <p
        className={cn(
          'mb-8 text-center text-sm text-slate-400 transition-opacity duration-300',
          sendingCode || initialLoading ? 'opacity-0' : 'opacity-100',
        )}
      >
        {t('We just sent a code to')} {email || phone}
      </p>

      <Form {...form}>
        <form
          className="w-full"
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormControl>
                  <InputOTP
                    maxLength={6}
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value);
                      handleChange(value);
                    }}
                    className="w-full!"
                    pattern={REGEXP_ONLY_DIGITS}
                    containerClassName="w-full"
                    autoFocus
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
                            'h-11.5 flex-[0_0_39px] rounded-md text-2xl',
                            'bg-dark-950 border',
                            codeError
                              ? 'border-red-100'
                              : 'border-dark-700 data-[active=true]:border-brand-primary',
                            'data-[active=true]:ring-0!',
                          )}
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </FormControl>
              </FormItem>
            )}
          />
        </form>
      </Form>

      {codeError && (
        <p className="mt-4 text-sm text-red-100">
          {t('invalid_verification_code_tip')}
        </p>
      )}

      {verifyingCode && (
        <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
          <Loader2 className="size-4 animate-spin" />
          <span>{t('Verifying code')}...</span>
        </div>
      )}

      <div className="mt-auto">
        {sendingCode ? (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 className="size-4 animate-spin" />
            <span>{t('Sending code')}...</span>
          </div>
        ) : lastSentTime ? (
          <div className="flex items-center gap-1 text-sm text-slate-400">
            <Countdown
              date={lastSentTime + 1000 * 30}
              renderer={({ formatted: { minutes, seconds } }) => {
                return (
                  <span className="text-sm text-slate-400">
                    {minutes}:{seconds}
                  </span>
                );
              }}
              onComplete={() => {
                setLastSentTime(null);
              }}
            />
            <span> {t('to resend code')}</span>
          </div>
        ) : (
          <Button variant="text" className="text-sm" onClick={handleResendCode}>
            {t('Resend Code')}
          </Button>
        )}
      </div>
    </div>
  );
};

export default EmailOrPhoneVerify;
