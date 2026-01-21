'use client';

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslations } from 'next-intl';
import { createExternalAccount } from '@/api/bridge.xyz';
import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  useWithdrawStep,
  useSelectedExternalAccountIdAtom,
} from '@/components/WithdrawToModal/store';
import { CreateExternalAccountsRequest } from '@/types/bridge.xyz';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AVAILABLE_COUNTRIES } from './countries';
import { useCWI } from '@/hooks/use-cwi';

type BasicKey =
  | 'currency'
  | 'account_type'
  | 'bank_name'
  | 'account_name'
  | 'first_name'
  | 'last_name'
  | 'account_owner_type'
  | 'account_owner_name';
type AccountKey = 'routing_number' | 'account_number' | 'checking_or_savings';
type IbanKey = 'account_number' | 'bic' | 'country';
type ClabeKey = 'account_number';
type AddressKey =
  | 'street_line_1'
  | 'country'
  | 'state'
  | 'city'
  | 'postal_code';

const basicFields: Array<{ label: string; key: BasicKey }> = [
  { label: 'Currency', key: 'currency' },
  // { label: 'Account Type', key: 'account_type' },
  { label: 'Bank Name', key: 'bank_name' },
  { label: 'Account Name', key: 'account_name' },
  { label: 'First Name', key: 'first_name' },
  { label: 'Last Name', key: 'last_name' },
  { label: 'Account Owner Type', key: 'account_owner_type' },
  { label: 'Account Owner Name', key: 'account_owner_name' },
];

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  error?: string;
  onBlur?: () => void;
}> = ({ label, value, onChange, readOnly, error, onBlur }) => (
  <div className="relative">
    {value && (
      <div className="absolute top-[10px] left-4 text-[10px] text-slate-500">
        {label}
      </div>
    )}
    <Input
      placeholder={label}
      className={`h-13 rounded-lg ${error ? '!border-red-100' : '!border-white/5'} bg-[#0C0D0DB2] px-4 py-[14px] text-sm text-slate-50 ${
        value ? 'pt-7' : ''
      }`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      readOnly={readOnly}
      onBlur={onBlur}
    />
    {error && <div className="mt-1 px-1 text-xs text-red-100">{error}</div>}
  </div>
);

const SelectField: React.FC<{
  label: string;
  value?: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
  error?: string;
  onBlur?: () => void;
}> = ({ label, value, onChange, options, error, onBlur }) => {
  return (
    <div className="relative">
      {value && (
        <div className="absolute top-[10px] left-4 text-[10px] text-slate-500">
          {label}
        </div>
      )}
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          className={`!h-13 w-full rounded-lg ${error ? '!border-red-100' : '!border-white/5'} bg-[#0C0D0DB2] px-4 py-[14px] text-sm hover:bg-[#0C0D0DB2] ${
            value ? 'pt-7 text-slate-50' : '!text-slate-500'
          }`}
          iconClassName={value && 'mb-3'}
          onBlur={onBlur}
        >
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent
          side="bottom"
          align="start"
          sideOffset={4}
          className="max-h-60 max-w-[364px] overflow-y-auto [&_[data-slot='select-scroll-down-button']]:hidden [&_[data-slot='select-scroll-up-button']]:hidden"
        >
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <div className="mt-1 px-1 text-xs text-red-100">{error}</div>}
    </div>
  );
};

export default function AddBankAccount() {
  const t = useTranslations();
  const { setStep } = useWithdrawStep();
  const [, setSelectedExternalAccountId] = useSelectedExternalAccountIdAtom();

  const [formData, setFormData] = useState<{
    currency: string;
    account_type: string;
    bank_name: string;
    account_name: string;
    first_name: string;
    last_name: string;
    account_owner_type: string;
    account_owner_name: string;
    account?: {
      routing_number: string;
      account_number: string;
      checking_or_savings: string;
    };
    clabe?: {
      account_number: string;
    };
    iban?: {
      account_number: string;
      bic: string;
      country: string;
    };
    address: {
      street_line_1: string;
      country: string;
      state: string;
      city: string;
      postal_code: string;
    };
  }>({
    currency: 'usd',
    account_type: 'us',
    bank_name: '',
    account_name: '',
    first_name: '',
    last_name: '',
    account_owner_type: 'individual',
    account_owner_name: '',
    account: {
      routing_number: '',
      account_number: '',
      checking_or_savings: 'checking',
    },
    // clabe: {
    //   account_number: '',
    // },
    address: {
      street_line_1: '',
      country: '',
      state: '',
      city: '',
      postal_code: '',
    },
  });

  const { customerId } = useCWI();

  const { mutateAsync: handleCreateExternalAccount, isPending } = useMutation({
    mutationFn: async (params: CreateExternalAccountsRequest) => {
      return createExternalAccount(customerId!, params);
    },
  });

  type Errors = {
    [K in BasicKey]?: string;
  } & (
    | {
        account?: Partial<Record<AccountKey, string>>;
        iban?: Partial<Record<IbanKey, string>>;
        clabe?: Partial<Record<ClabeKey, string>>;
      }
    | {
        account?: Partial<Record<AccountKey, string>>;
        iban?: Partial<Record<IbanKey, string>>;
        clabe?: Partial<Record<ClabeKey, string>>;
      }
  ) & {
      address: Partial<Record<AddressKey, string>>;
    };

  type Touched = {
    [K in BasicKey]?: boolean;
  } & (
    | {
        account?: Partial<Record<AccountKey, boolean>>;
        iban?: Partial<Record<IbanKey, boolean>>;
        clabe?: Partial<Record<ClabeKey, boolean>>;
      }
    | {
        account: Partial<Record<AccountKey, boolean>>;
        iban?: Partial<Record<IbanKey, boolean>>;
        clabe?: Partial<Record<ClabeKey, boolean>>;
      }
  ) & {
      address: Partial<Record<AddressKey, boolean>>;
    };
  const [errors, setErrors] = useState<Errors>({
    account: {},
    clabe: {},
    address: {},
  });
  const [touched, setTouched] = useState<Touched>({
    account: {},
    clabe: {},
    address: {},
  });

  const accountFields: Array<{ label: string; key: string }> =
    formData.account_type === 'iban'
      ? [
          { label: 'Account Number', key: 'account_number' },
          { label: 'BIC', key: 'bic' },
          { label: 'Country or Region', key: 'country' },
        ]
      : [
          { label: 'Routing Number', key: 'routing_number' },
          { label: 'Account Number', key: 'account_number' },
          { label: 'Checking or Savings', key: 'checking_or_savings' },
        ].filter((item) =>
          formData.account_type === 'clabe'
            ? item.key === 'account_number'
            : true,
        );

  const addressFields: Array<{ label: string; key: AddressKey }> =
    formData.account_type === 'iban'
      ? []
      : [
          { label: 'Street Line 1', key: 'street_line_1' },
          { label: 'Country or Region', key: 'country' },
          { label: 'State', key: 'state' },
          { label: 'City', key: 'city' },
          { label: 'Postal Code', key: 'postal_code' },
        ];

  const hasErrors = useMemo(() => {
    // basic fields errors
    for (const f of basicFields) {
      if (errors[f.key]) return true;
    }

    // account / iban / clabe errors
    if (formData.account_type === 'iban') {
      if (errors.iban && Object.values(errors.iban).some(Boolean)) return true;
    } else if (formData.account_type === 'clabe') {
      if (errors.clabe && Object.values(errors.clabe).some(Boolean))
        return true;
    } else {
      if (errors.account && Object.values(errors.account).some(Boolean))
        return true;
    }

    // address errors (if address exists)
    if (errors.address && Object.values(errors.address).some(Boolean))
      return true;

    return false;
  }, [errors, formData.account_type]);

  // Check if there are unfilled required fields
  const hasUnfilledFields = useMemo(() => {
    // helper
    const isEmpty = (v: unknown) =>
      v === undefined ||
      v === null ||
      (typeof v === 'string' && v.trim() === '');

    // basic fields: if key exists on formData, it must be non-empty
    for (const f of basicFields) {
      const val = formData[f.key];
      if (val === undefined) continue;
      if (isEmpty(val)) return true;
    }

    // account type specific required fields
    if (formData.account_type === 'iban') {
      const iban = formData.iban;
      if (!iban) return true;
      if (isEmpty(iban.account_number)) return true;
      if (isEmpty(iban.bic)) return true;
      if (isEmpty(iban.country)) return true;
    } else if (formData.account_type === 'clabe') {
      const clabe = formData.clabe;
      if (!clabe) return true;
      if (isEmpty(clabe.account_number)) return true;
      // address required for non-iban
      const addr = formData.address;
      if (!addr) return true;
      if (isEmpty(addr.street_line_1)) return true;
      if (isEmpty(addr.country)) return true;
      if (isEmpty(addr.state)) return true;
      if (isEmpty(addr.city)) return true;
      if (isEmpty(addr.postal_code)) return true;
    } else {
      const account = formData.account;
      if (!account) return true;
      if (isEmpty(account.routing_number)) return true;
      if (isEmpty(account.account_number)) return true;
      if (isEmpty(account.checking_or_savings)) return true;
      // address required for non-iban
      const addr = formData.address;
      if (!addr) return true;
      if (isEmpty(addr.street_line_1)) return true;
      if (isEmpty(addr.country)) return true;
      if (isEmpty(addr.state)) return true;
      if (isEmpty(addr.city)) return true;
      if (isEmpty(addr.postal_code)) return true;
    }

    return false;
  }, [formData]);

  const validateBasic = (key: BasicKey, value: string): string | undefined => {
    if (!value) {
      const label = key
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      return t(`${label} cannot be empty`);
    }
    return undefined;
  };
  const validateAccount = (
    key: AccountKey | IbanKey,
    value: string,
  ): string | undefined => {
    if (!value) {
      const label = key
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      return t(`${label} cannot be empty`);
    }
    if (key === 'routing_number') {
      if (!/^\d{9}$/.test(value)) return t('Invalid Routing Number');
    }
    if (formData.account_type === 'iban') {
      if (key === 'account_number') {
        if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/i.test(value)) {
          return t('Invalid Account Number');
        }
      }
      if (key === 'bic') {
        if (!/^[A-Z0-9]{8}([A-Z0-9]{3})?$/i.test(value)) {
          return t('Invalid BIC');
        }
      }
      if (key === 'country') {
        if (!/^[A-Z]{2,3}$/i.test(value)) {
          return t('Invalid Country Code');
        }
      }
    } else if (key === 'account_number') {
      if (formData.account_type === 'clabe') {
        if (!/^\d{18}$/.test(value)) return t('Invalid Account Number');
      } else {
        if (!/^\d{4,18}$/.test(value)) return t('Invalid Account Number');
      }
    }
    return undefined;
  };
  const validateAddress = (
    key: AddressKey,
    value: string,
  ): string | undefined => {
    if (!value) {
      const label = key
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      return t(`${label} cannot be empty`);
    }
    if (key === 'street_line_1') {
      // Require a leading street number followed by a street name, e.g., "123 Main St"
      const hasLeadingStreetNumber = /^\s*\d+\s+.+/.test(value);
      if (!hasLeadingStreetNumber) {
        return t('Street Line 1 Validation');
      }
    }
    return undefined;
  };

  const handleInputChange = (field: string, value: string) => {
    if (field === 'currency') {
      const formDataCopy = JSON.parse(JSON.stringify(formData));
      if (value === 'usd') {
        delete formDataCopy.clabe;
        delete formDataCopy.iban;
        formDataCopy.account = {
          routing_number: '',
          account_number: '',
          checking_or_savings: 'checking',
        };
        formDataCopy.address = {
          street_line_1: '',
          country: '',
          state: '',
          city: '',
          postal_code: '',
        };
        formDataCopy.currency = 'usd';
        formDataCopy.account_type = 'us';
      } else if (value === 'eur') {
        delete formDataCopy.account;
        delete formDataCopy.clabe;
        delete formDataCopy.address;
        formDataCopy.iban = {
          account_number: '',
          bic: '',
          country: '',
        };
        const nextTouched: Touched = {
          iban: {},
        } as Touched;
        accountFields.forEach((f) => {
          (nextTouched.iban as Partial<Record<IbanKey, boolean>>)[
            f.key as IbanKey
          ] = false;
        });
        setTouched(nextTouched);
        formDataCopy.currency = 'eur';
        formDataCopy.account_type = 'iban';
      } else if (value === 'mxn') {
        delete formDataCopy.account;
        delete formDataCopy.iban;
        formDataCopy.clabe = { account_number: '' };
        formDataCopy.address = {
          street_line_1: '',
          country: '',
          state: '',
          city: '',
          postal_code: '',
        };
        const nextTouched: Touched = {
          clabe: {},
        } as Touched;
        accountFields.forEach((f) => {
          (nextTouched.clabe as Partial<Record<ClabeKey, boolean>>)[
            f.key as ClabeKey
          ] = false;
        });
        setTouched(nextTouched);
        formDataCopy.currency = 'mxn';
        formDataCopy.account_type = 'clabe';
      }
      setFormData(formDataCopy);
      // if (value === 'iban') {
      //   delete formDataCopy.account;
      //   delete formDataCopy.clabe;
      //   formDataCopy.iban = {
      //     account_number: '',
      //     bic: '',
      //     country: '',
      //   };
      //   const nextTouched: Touched = {
      //     iban: {},
      //   } as Touched;
      //   accountFields.forEach((f) => {
      //     (nextTouched.iban as Partial<Record<IbanKey, boolean>>)[
      //       f.key as IbanKey
      //     ] = false;
      //   });
      //   setTouched(nextTouched);
      // } else if (value === 'clabe') {
      //   delete formDataCopy.account;
      //   delete formDataCopy.iban;
      //   formDataCopy.clabe = { account_number: '' };
      //   const nextTouched: Touched = {
      //     clabe: {},
      //   } as Touched;
      //   accountFields.forEach((f) => {
      //     (nextTouched.clabe as Partial<Record<ClabeKey, boolean>>)[
      //       f.key as ClabeKey
      //     ] = false;
      //   });
      //   setTouched(nextTouched);
      // } else {
      //   delete formDataCopy.clabe;
      //   delete formDataCopy.iban;
      //   formDataCopy.account = {
      //     routing_number: '',
      //     account_number: '',
      //     checking_or_savings: 'checking',
      //   };
      // }
      // formDataCopy[field] = value;
      // setFormData(formDataCopy);
    } else {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }

    if ((basicFields.map((b) => b.key) as string[]).includes(field)) {
      const key = field as BasicKey;
      const err = validateBasic(key, value);
      setErrors((prev) => ({ ...prev, [key]: err }));
    }
  };

  const handleNestedInputChange = (
    section: 'clabe' | 'account' | 'address' | 'iban',
    field: string,
    value: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));

    if (section === 'account' || section === 'clabe' || section === 'iban') {
      let key: AccountKey | ClabeKey | IbanKey;
      let err: string | undefined;
      if (section === 'account') {
        key = field as AccountKey;
        err = validateAccount(key, value);
      } else if (section === 'iban') {
        key = field as IbanKey;
        err = validateAccount(key, value);
      } else if (section === 'clabe') {
        key = field as ClabeKey;
        err = validateAccount(key, value);
      }

      setErrors((prev) => {
        if (formData.account_type === 'iban') {
          return {
            ...prev,
            iban: { ...prev.iban, [key]: err },
            account: undefined,
            clabe: undefined,
          };
        } else if (formData.account_type === 'clabe') {
          return {
            ...prev,
            clabe: { ...prev.clabe, [key]: err },
            account: undefined,
            iban: undefined,
          };
        } else {
          return {
            ...prev,
            account: { ...prev.account, [key]: err },
            clabe: undefined,
            iban: undefined,
          };
        }
      });
    } else {
      const key = field as AddressKey;
      const err = validateAddress(key, value);
      setErrors((prev) => ({
        ...prev,
        address: { ...prev.address, [key]: err },
      }));
    }
  };

  const handleNext = async () => {
    // Touch all & validate
    const nextTouched: Touched = {
      account: {},
      iban: {},
      clabe: {},
      address: {},
    } as Touched;
    basicFields.forEach((f) => {
      nextTouched[f.key] = true;
    });
    if (formData.account_type === 'iban') {
      accountFields.forEach((f) => {
        nextTouched.iban![f.key as IbanKey] = true;
      });
    } else if (formData.account_type === 'clabe') {
      accountFields.forEach((f) => {
        nextTouched.clabe![f.key as ClabeKey] = true;
      });
    } else {
      accountFields.forEach((f) => {
        nextTouched.account![f.key as AccountKey] = true;
      });
    }
    addressFields.forEach((f) => {
      (nextTouched.address as Record<string, boolean>)[f.key] = true;
    });
    setTouched(nextTouched);

    const nextErrors: Errors = {
      account: {},
      iban: {},
      clabe: {},
      address: {},
    };
    basicFields.forEach((f) => {
      nextErrors[f.key] = validateBasic(f.key, formData[f.key]);
    });
    if (formData.account_type === 'iban') {
      accountFields.forEach((f) => {
        nextErrors.iban![f.key as IbanKey] = validateAccount(
          f.key as IbanKey,
          formData.iban![f.key as IbanKey],
        );
      });
    } else if (formData.account_type === 'clabe') {
      accountFields.forEach((f) => {
        nextErrors.clabe![f.key as ClabeKey] = validateAccount(
          f.key as ClabeKey,
          formData.clabe![f.key as ClabeKey],
        );
      });
    } else {
      accountFields.forEach((f) => {
        nextErrors.account![f.key as AccountKey] = validateAccount(
          f.key as AccountKey,
          formData.account![f.key as AccountKey],
        );
      });
    }
    addressFields.forEach((f) => {
      nextErrors.address![f.key] = validateAddress(
        f.key,
        formData.address[f.key],
      );
    });
    setErrors(nextErrors);
    const hasError =
      Object.values(nextErrors).some((v) => typeof v === 'string' && v) ||
      (formData.account_type === 'iban'
        ? Object.values(nextErrors.iban ?? {}).some((v) => v)
        : formData.account_type === 'clabe'
          ? Object.values(nextErrors.clabe ?? {}).some((v) => v)
          : Object.values(nextErrors.account ?? {}).some((v) => v)) ||
      Object.values(nextErrors.address).some((v) => v);
    if (hasError) {
      return;
    }

    try {
      const res = await handleCreateExternalAccount(
        formData as CreateExternalAccountsRequest,
      );
      setSelectedExternalAccountId(res.id);
      setStep((s) => s + 1);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : t('An error occurred');
      toast.error(message);
    }
  };

  return (
    <div className="flex h-[457.43px] max-h-[88vh] flex-col gap-4 overflow-auto p-4">
      <div className="flex flex-col gap-2">
        {basicFields.map((f) => (
          <div key={f.key} className="flex flex-col gap-2">
            {f.key === 'currency' ? (
              <SelectField
                label={f.label}
                value={formData.currency}
                onChange={(v) => handleInputChange('currency', v)}
                error={touched.currency ? errors.currency : undefined}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, currency: true }))
                }
                options={[
                  { label: 'USD', value: 'usd' },
                  { label: 'EUR', value: 'eur' },
                  { label: 'MXN', value: 'mxn' },
                ]}
              />
            ) : f.key === 'account_type' ? (
              <SelectField
                label={f.label}
                value={formData.account_type}
                onChange={(v) => handleInputChange('account_type', v)}
                error={touched.account_type ? errors.account_type : undefined}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, account_type: true }))
                }
                options={[
                  { label: 'US', value: 'us' },
                  { label: 'IBAN', value: 'iban' },
                  { label: 'CLABE', value: 'clabe' },
                ]}
              />
            ) : f.key === 'account_owner_type' ? (
              <Field
                label={f.label}
                value={formData.account_owner_type}
                onChange={() =>
                  handleInputChange('account_owner_type', 'individual')
                }
                readOnly
              />
            ) : (
              <Field
                label={f.label}
                value={formData[f.key]}
                onChange={(v) => handleInputChange(f.key, v)}
                error={touched[f.key] ? errors[f.key] : undefined}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, [f.key]: true }))
                }
              />
            )}
          </div>
        ))}
      </div>

      <div>
        <div className="px-1 py-2 text-xs font-medium text-slate-400">
          {t('Account')}
        </div>
        <div className="flex flex-col gap-2">
          {accountFields.map((f) => (
            <div key={`account.${f.key}`} className="flex flex-col gap-2">
              {f.key === 'checking_or_savings' ? (
                <SelectField
                  label={f.label}
                  value={formData.account!.checking_or_savings}
                  onChange={(v) =>
                    handleNestedInputChange('account', 'checking_or_savings', v)
                  }
                  error={
                    touched.account?.checking_or_savings
                      ? errors.account?.checking_or_savings
                      : undefined
                  }
                  onBlur={() =>
                    setTouched((prev) => ({
                      ...prev,
                      account: { ...prev.account, checking_or_savings: true },
                    }))
                  }
                  options={[
                    { label: 'Checking', value: 'checking' },
                    { label: 'Savings', value: 'savings' },
                  ]}
                />
              ) : f.key === 'country' ? (
                <SelectField
                  label={f.label}
                  value={formData.iban?.country}
                  onChange={(v) =>
                    handleNestedInputChange('iban', 'country', v)
                  }
                  error={
                    touched.iban?.[f.key] ? errors.iban?.[f.key] : undefined
                  }
                  onBlur={() =>
                    setTouched((prev) => ({
                      ...prev,
                      iban: { ...prev.iban, [f.key]: true },
                    }))
                  }
                  options={AVAILABLE_COUNTRIES.map((c) => ({
                    label: c.name,
                    value: c.iso3,
                  })).sort((a, b) => a.label.localeCompare(b.label))}
                />
              ) : (
                <Field
                  label={f.label}
                  value={
                    formData.account_type === 'iban'
                      ? f.key === 'account_number'
                        ? (formData.iban?.account_number ?? '')
                        : f.key === 'bic'
                          ? (formData.iban?.bic ?? '')
                          : f.key === 'country'
                            ? (formData.iban?.country ?? '')
                            : ''
                      : formData.account_type === 'clabe'
                        ? f.key === 'account_number'
                          ? (formData.clabe?.account_number ?? '')
                          : ''
                        : f.key === 'routing_number'
                          ? (formData.account?.routing_number ?? '')
                          : f.key === 'account_number'
                            ? (formData.account?.account_number ?? '')
                            : f.key === 'checking_or_savings'
                              ? (formData.account?.checking_or_savings ?? '')
                              : ''
                  }
                  onChange={(v) =>
                    handleNestedInputChange(
                      formData.account_type === 'iban'
                        ? 'iban'
                        : formData.account_type === 'clabe'
                          ? 'clabe'
                          : 'account',
                      f.key,
                      v,
                    )
                  }
                  error={
                    formData.account_type === 'iban'
                      ? touched.iban?.[f.key as keyof typeof touched.iban]
                        ? errors.iban?.[f.key as keyof typeof errors.iban]
                        : undefined
                      : formData.account_type === 'clabe'
                        ? touched.clabe?.[f.key as keyof typeof touched.clabe]
                          ? errors.clabe?.[f.key as keyof typeof touched.clabe]
                          : undefined
                        : (touched.account?.[
                              f.key as keyof typeof touched.account
                            ] as boolean | undefined)
                          ? errors.account?.[
                              f.key as keyof typeof errors.account
                            ]
                          : undefined
                  }
                  onBlur={() =>
                    setTouched((prev) =>
                      formData.account_type === 'iban'
                        ? {
                            ...prev,
                            iban: { ...prev.iban, [f.key]: true },
                          }
                        : formData.account_type === 'clabe'
                          ? {
                              ...prev,
                              clabe: { ...prev.clabe, [f.key]: true },
                            }
                          : {
                              ...prev,
                              account: { ...prev.account, [f.key]: true },
                            },
                    )
                  }
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <div>
        {formData.account_type !== 'iban' && (
          <div className="px-1 py-2 text-xs font-medium text-slate-400">
            {t('Address')}
          </div>
        )}
        <div className="flex flex-col gap-2">
          {addressFields.map((f) => (
            <div key={`address.${f.key}`} className="flex flex-col gap-2">
              {f.key === 'country' ? (
                <SelectField
                  label={f.label}
                  value={formData.address.country}
                  onChange={(v) =>
                    handleNestedInputChange('address', 'country', v)
                  }
                  error={
                    touched.address?.[f.key]
                      ? errors.address?.[f.key]
                      : undefined
                  }
                  onBlur={() =>
                    setTouched((prev) => ({
                      ...prev,
                      address: { ...prev.address, [f.key]: true },
                    }))
                  }
                  options={AVAILABLE_COUNTRIES.map((c) => ({
                    label: c.name,
                    value: c.iso3,
                  })).sort((a, b) => a.label.localeCompare(b.label))}
                />
              ) : (
                <Field
                  label={f.label}
                  value={formData.address[f.key]}
                  onChange={(v) => handleNestedInputChange('address', f.key, v)}
                  error={
                    touched.address?.[f.key]
                      ? errors.address?.[f.key]
                      : undefined
                  }
                  onBlur={() =>
                    setTouched((prev) => ({
                      ...prev,
                      address: { ...prev.address, [f.key]: true },
                    }))
                  }
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Next Button */}
      <Button
        variant="default"
        className="h-10 w-full rounded-full"
        onClick={handleNext}
        disabled={hasErrors || hasUnfilledFields || isPending}
      >
        {isPending && (
          <Loader2 className="text-brand-primary size-5 animate-spin" />
        )}
        {t('Next')}
      </Button>
    </div>
  );
}
