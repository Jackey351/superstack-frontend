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

const countries = [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'AU', label: 'Australia' },
];

const usStates = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' },
];

export default function PersonDetails() {
  const [, setNoahStep] = useNoahStep();
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    country: 'US',
    state: '',
    postalCode: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNext = () => {
    setNoahStep(NoahStep.QUESTIONNAIRE);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Address */}
      <div className="flex flex-col gap-2">
        <Input
          placeholder="Address"
          value={formData.address}
          onChange={(e) => handleInputChange('address', e.target.value)}
          className="bg-dark-800 border-dark-700 h-12 text-white placeholder:text-slate-400"
        />
      </div>

      {/* City */}
      <div className="flex flex-col gap-2">
        <Input
          placeholder="City"
          value={formData.city}
          onChange={(e) => handleInputChange('city', e.target.value)}
          className="bg-dark-800 border-dark-700 h-12 text-white placeholder:text-slate-400"
        />
      </div>

      {/* Country */}
      <div className="flex flex-col gap-2">
        <label className="text-sm text-slate-400">Country or Region</label>
        <Select
          value={formData.country}
          onValueChange={(value) => handleInputChange('country', value)}
        >
          <SelectTrigger className="bg-dark-800 border-dark-700 h-12 w-full text-white">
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

      {/* State */}
      <div className="flex flex-col gap-2">
        <label className="text-sm text-slate-400">State</label>
        <Select
          value={formData.state}
          onValueChange={(value) => handleInputChange('state', value)}
        >
          <SelectTrigger className="bg-dark-800 border-dark-700 h-12 w-full text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-dark-800 border-dark-700">
            {usStates.map((state) => (
              <SelectItem key={state.value} value={state.value}>
                {state.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Postal Code */}
      <div className="flex flex-col gap-2">
        <Input
          placeholder="Postal Code"
          value={formData.postalCode}
          onChange={(e) => handleInputChange('postalCode', e.target.value)}
          className="bg-dark-800 border-dark-700 h-12 text-white placeholder:text-slate-400"
        />
      </div>

      {/* Next Button */}
      <Button
        variant="default"
        className="mt-4 h-12 w-full"
        onClick={handleNext}
        // disabled={!isFormValid}
      >
        Next
      </Button>
    </div>
  );
}
