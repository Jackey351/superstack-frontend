'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { createBridgeKYCLinks } from '@/api/bridge.xyz';
import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import SelectField from '@/components/SelectField';
import {
  ALL_COUNTRIES,
  RiskClassification,
} from '@/components/ActiveWallet/routes/AddBankAccount/countries';
import InputField from '@/components/InputField';
import ErrorIcon from '@/public/error.svg';
import { useCWI } from '@/hooks/use-cwi';

export default function BaseInfo({
  handleNextCallback,
}: {
  handleNextCallback: () => void;
}) {
  const t = useTranslations();
  // const [, setBridgeStep] = useBridgeStep();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    country: {
      name: '',
      iso3: '',
      riskClassification: '' as RiskClassification,
    },
    checked: false,
  });

  const { customerId, setCustomerId, updateCWI } = useCWI();
  const { mutateAsync: createLinks, isPending } = useMutation({
    mutationFn: async ({
      fullName,
      email,
    }: {
      fullName: string;
      email: string;
    }) => {
      // const returnUrl = location.origin.startsWith('http://localhost')
      //   ? 'https://test.superstack.xyz'
      //   : location.origin;
      return createBridgeKYCLinks(fullName, email);
    },
  });

  const handleInputChange = (
    field: string,
    value: string | boolean,
    name?: string,
    riskClassification?: string,
  ) => {
    if (field === 'country') {
      setFormData((prev) => ({
        ...prev,
        [field]: {
          ...prev[field],
          name: name!,
          iso3: value as string,
          riskClassification: riskClassification as RiskClassification,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleNext = async () => {
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.country.name ||
      formData.country.riskClassification === 'Prohibited' ||
      formData.country.riskClassification === 'Controlled' ||
      isPending
      // ||
      // !formData.checked
    )
      return;

    try {
      if (!customerId) {
        const data = await createLinks({
          fullName: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
        });
        if (data?.customer_id) {
          setCustomerId(data.customer_id);
          updateCWI({ customer_id: data.customer_id });
        }
      }

      // setBridgeStep(BridgeStep.ONBOARDING);
      handleNextCallback();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'An error occurred';
      toast.error(message);
    }
  };

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* FirstName */}
      <div className="flex flex-col gap-2">
        {/* <Input
          placeholder={t('FirstName')}
          value={formData.firstName}
          onChange={(e) => handleInputChange('firstName', e.target.value)}
          // className="border-dark-700 h-12 bg-[#0C0D0DB2]/70 text-white placeholder:text-slate-500"
        /> */}
        <InputField
          label={t('FirstName')}
          value={formData.firstName}
          onChange={(v) => handleInputChange('firstName', v)}
        />
      </div>

      {/* LastName */}
      <div className="flex flex-col gap-2">
        {/* <Input
          placeholder={t('LastName')}
          value={formData.lastName}
          onChange={(e) => handleInputChange('lastName', e.target.value)}
          className="border-dark-700 h-12 bg-[#0C0D0DB2]/70 text-white placeholder:text-slate-500"
        /> */}
        <InputField
          label={t('LastName')}
          value={formData.lastName}
          onChange={(v) => handleInputChange('lastName', v)}
        />
      </div>

      {/* Email */}
      <div className="flex flex-col gap-2">
        {/* <Input
          placeholder={t('Email')}
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          className="border-dark-700 h-12 bg-[#0C0D0DB2]/70 text-white placeholder:text-slate-500"
        /> */}
        <InputField
          label={t('Email')}
          value={formData.email}
          onChange={(v) => handleInputChange('email', v)}
        />
      </div>

      {/* Country or Region */}
      <SelectField
        showTitle
        useLabelAsUniqueKey
        label={t('Country or Region')}
        value={formData.country.name}
        onChange={(value, label, extra) =>
          handleInputChange(
            'country',
            value,
            label,
            (extra as { riskClassification?: string })?.riskClassification,
          )
        }
        options={ALL_COUNTRIES.map((c) => ({
          label: c.name,
          value: c.iso3,
          extra: { riskClassification: c.riskClassification },
        })).sort((a, b) => a.label.localeCompare(b.label))}
      />
      {formData.country.iso3 === 'USA' && (
        <div className="flex items-center gap-1.5">
          <ErrorIcon className="size-3 text-slate-500" />
          <div className="text-xs text-slate-500">
            {t('This service isn’t available in New York, USA yet')}
          </div>
        </div>
      )}
      {/* <div className="flex gap-2.5">
        <Checkbox
          checked={formData.checked}
          className="size-4! cursor-pointer rounded-xs!"
          onClick={() => handleInputChange('checked', !formData.checked)}
        />
        <div
          className="cursor-pointer text-xs text-[#ccc]"
          onClick={() => handleInputChange('checked', !formData.checked)}
        >
          {t('bridge_terms_of_service_and_privacy_policy_tip')}{' '}
          <Link
            href={`https://www.bridge.xyz/legal/eea-user-terms/bridge-building-sp-zoo`}
            target="_blank"
            rel="noreferrer noopener"
            className="underline"
            onClick={(e) => e.stopPropagation()}
          >
            {t('Terms of Service')}
          </Link>{' '}
          {t('and')}{' '}
          <Link
            href={`https://www.bridge.xyz/legal/eea-privacy-policy/bridge-building-sp-zoo`}
            target="_blank"
            rel="noreferrer noopener"
            className="underline"
            onClick={(e) => e.stopPropagation()}
          >
            {t('Privacy Policy')}
          </Link>
        </div>
      </div> */}
      {/* Next Button */}
      <Button
        variant="default"
        className="h-10 w-full rounded-full"
        onClick={handleNext}
        disabled={
          !formData.firstName ||
          !formData.lastName ||
          !formData.email ||
          !formData.country.name ||
          formData.country.riskClassification === 'Prohibited' ||
          formData.country.riskClassification === 'Controlled' ||
          // !formData.checked ||
          isPending
        }
      >
        {isPending && (
          <Loader2 className="text-brand-primary size-5 animate-spin" />
        )}
        {t(
          formData.country.riskClassification === 'Prohibited' ||
            formData.country.riskClassification === 'Controlled'
            ? 'Country Unsupported'
            : 'Next',
        )}
      </Button>
    </div>
  );
}
