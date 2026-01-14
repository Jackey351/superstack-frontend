'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { NoahStep, useNoahStep } from '../store';

const countries = [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'AU', label: 'Australia' },
];

const incomeSourceOptions = [
  { value: 'salary', label: 'Salary' },
  { value: 'pension', label: 'Pension' },
  { value: 'investment', label: 'Investment' },
  { value: 'business', label: 'Business' },
  { value: 'other', label: 'Other' },
];

const employmentStatusOptions = [
  { value: 'employed', label: 'Employed' },
  { value: 'unemployed', label: 'Unemployed' },
  { value: 'self_employed', label: 'Self-employed' },
  { value: 'retired', label: 'Retired' },
  { value: 'student', label: 'Student' },
];

export default function Questionnaire() {
  const [, setNoahStep] = useNoahStep();
  const [formData, setFormData] = useState({
    country: 'US',
    incomeSource: 'salary',
    employmentStatus: 'employed',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNext = () => {
    if (
      formData.country &&
      formData.incomeSource &&
      formData.employmentStatus
    ) {
      setNoahStep(NoahStep.PHONE_VERIFICATION);
    }
  };

  const isFormValid =
    formData.country && formData.incomeSource && formData.employmentStatus;

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Country Selection */}
      <div className="flex flex-col gap-2">
        <label className="text-sm text-slate-400">Country of citizenship</label>
        <Select
          value={formData.country}
          onValueChange={(value) => handleInputChange('country', value)}
        >
          <SelectTrigger className="bg-dark-800 border-dark-700 h-12 w-full text-slate-50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-dark-800 border-dark-700">
            {countries.map((country) => (
              <SelectItem key={country.value} value={country.value}>
                {country.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Income Source */}
      <div className="flex flex-col gap-4">
        <label className="text-sm text-slate-400">
          What&apos;s your main source of income?{' '}
          <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-col gap-2">
          {incomeSourceOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`flex h-12 items-center rounded-lg border px-4 text-left transition-colors ${
                formData.incomeSource === option.value
                  ? 'border-brand-primary bg-brand-primary/20 text-brand-primary-hover'
                  : 'bg-dark-800 border-dark-700 hover:bg-dark-700 text-slate-50'
              }`}
              onClick={() => handleInputChange('incomeSource', option.value)}
            >
              <span className="text-base font-medium">{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Employment Status */}
      <div className="flex flex-col gap-4">
        <label className="text-sm text-slate-400">
          What&apos;s your employment status?{' '}
          <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-col gap-2">
          {employmentStatusOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`flex h-12 items-center rounded-lg border px-4 text-left transition-colors ${
                formData.employmentStatus === option.value
                  ? 'border-brand-primary bg-brand-primary/20 text-brand-primary-hover'
                  : 'bg-dark-800 border-dark-700 hover:bg-dark-700 text-slate-50'
              }`}
              onClick={() =>
                handleInputChange('employmentStatus', option.value)
              }
            >
              <span className="text-base font-medium">{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Next Button */}
      <Button
        variant="default"
        className="mt-4 h-12 w-full"
        onClick={handleNext}
        disabled={!isFormValid}
      >
        Next
      </Button>
    </div>
  );
}
