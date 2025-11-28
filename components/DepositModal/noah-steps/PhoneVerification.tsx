'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { NoahStep, useNoahStep } from '../store';

const countryCodes = [
  { value: '+1', label: '+1', country: 'US' },
  { value: '+44', label: '+44', country: 'GB' },
  { value: '+86', label: '+86', country: 'CN' },
  { value: '+81', label: '+81', country: 'JP' },
  { value: '+49', label: '+49', country: 'DE' },
  { value: '+33', label: '+33', country: 'FR' },
  { value: '+91', label: '+91', country: 'IN' },
  { value: '+61', label: '+61', country: 'AU' },
];

export default function PhoneVerification() {
  const [, setNoahStep] = useNoahStep();
  const [formData, setFormData] = useState({
    countryCode: '+1',
    phoneNumber: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNext = async () => {
    if (formData.countryCode && formData.phoneNumber) {
      setIsLoading(true);

      // Simulate API call to send verification code
      setTimeout(() => {
        setIsLoading(false);
        setNoahStep(NoahStep.VERIFICATION_CODE);
      }, 2000);
    }
  };

  const isFormValid = formData.countryCode && formData.phoneNumber.length >= 6;

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Phone Number Input */}
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          <Select
            value={formData.countryCode}
            onValueChange={(value) => handleInputChange('countryCode', value)}
          >
            <SelectTrigger className="bg-dark-800 border-dark-700 h-12 w-24 text-white data-[size=default]:h-12">
              <SelectValue>{formData.countryCode}</SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-dark-800 border-dark-700">
              {countryCodes.map((code, index) => (
                <SelectItem key={`${code.value}-${index}`} value={code.value}>
                  {code.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            placeholder="Phone Number"
            value={formData.phoneNumber}
            onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
            className="bg-dark-800 border-dark-700 h-12 flex-1 text-white placeholder:text-slate-400"
            type="tel"
          />
        </div>

        <p className="text-center text-sm text-slate-400">
          Enter your phone number to receive a verification code
        </p>
      </div>

      {/* Next Button */}
      <Button
        variant="default"
        className="mt-4 h-12 w-full"
        onClick={handleNext}
        disabled={!isFormValid || isLoading}
      >
        {isLoading ? 'Sending...' : 'Next'}
      </Button>
    </div>
  );
}
