import { useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Phone } from 'lucide-react';
import {
  defaultValues,
  formSchema,
  isValidPhone,
} from '@/components/WalletConnect/routes/home/formSchema';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import z from 'zod';
import EmailOrPhoneVerify from './EmailOrPhoneVerify';
import { useBindAccountContext } from '../../context/BindAccountProvider';

const ConnectPhoneNumber = () => {
  const t = useTranslations();
  const [state, setState] = useState({ phone: '' });
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  const { isPhoneVerify, setIsPhoneVerify } = useBindAccountContext();

  const countryCodeValue = form.watch('countryCode');
  const phoneNumberValue = form.watch('phoneNumber');

  const handlePhoneSubmit = useCallback(() => {
    const countryCode = form.getValues('countryCode');
    const phoneNumber = form.getValues('phoneNumber');
    if (countryCode && phoneNumber) {
      // navigate('/email-verify', {
      //   state: { phone: `+${countryCode}${phoneNumber}` },
      // });
      setState({ phone: `+${countryCode}${phoneNumber}` });
      setIsPhoneVerify(true);
    }
  }, [setIsPhoneVerify, form]);

  return (
    <div>
      {isPhoneVerify ? (
        <EmailOrPhoneVerify
          state={state}
          handleBack={() => setIsPhoneVerify(false)}
        />
      ) : (
        <div className="m-auto w-[calc(100%-32px)] pt-2 pb-4">
          <Form {...form}>
            <div className="mt-2 flex w-full flex-col gap-2">
              <FormItem className="flex w-full items-center gap-2">
                <FormField
                  control={form.control}
                  name="countryCode"
                  render={({ field }) => (
                    <FormControl>
                      <div className="border-white-300 focus-within:border-dark-500 flex items-center rounded-lg border bg-black/40 pl-3 transition-colors duration-200">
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
                <div className="border-white-400 focus-within:border-brand-primary/75 flex min-w-0 flex-1 items-center gap-3 rounded-lg border bg-black/40 px-3 transition-colors duration-200">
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
      )}
    </div>
  );
};

export default ConnectPhoneNumber;
