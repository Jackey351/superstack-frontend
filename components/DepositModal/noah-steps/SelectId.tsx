'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronRight } from 'lucide-react';
import { NoahIdType, NoahStep, useNoahIdType, useNoahStep } from '../store';

const countries = [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'AU', label: 'Australia' },
];

const idTypes = [
  {
    id: NoahIdType.NATIONAL_ID,
    label: 'National ID',
    nextStep: NoahStep.UPLOAD_ID,
  },
  {
    id: NoahIdType.DRIVING_LICENSE,
    label: 'Driver License',
    nextStep: NoahStep.UPLOAD_ID,
  },
  {
    id: NoahIdType.PASSPORT,
    label: 'Passport',
    nextStep: NoahStep.UPLOAD_ID,
  },
];

export default function SelectId() {
  const [, setNoahStep] = useNoahStep();
  const [, setNoahIdType] = useNoahIdType();
  const [selectedCountry, setSelectedCountry] = React.useState('US');

  const handleIdTypeSelect = (idType: NoahIdType, nextStep: NoahStep) => {
    setNoahStep(nextStep);
    setNoahIdType(idType);
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Country Selection */}
      <div className="flex flex-col gap-2">
        <label className="text-sm text-slate-400">Issuing Country</label>
        <Select value={selectedCountry} onValueChange={setSelectedCountry}>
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

      {/* ID Type Selection */}
      <div className="flex flex-col gap-3">
        {idTypes.map((idType) => (
          <Button
            key={idType.id}
            variant="ghost"
            className="bg-dark-800 border-dark-700 hover:bg-dark-700 flex h-14 w-full items-center justify-between rounded-lg border px-4 text-white hover:text-white"
            onClick={() => handleIdTypeSelect(idType.id, idType.nextStep)}
          >
            <span className="text-base font-medium">{idType.label}</span>
            <ChevronRight className="h-5 w-5 text-slate-400" />
          </Button>
        ))}
      </div>
    </div>
  );
}
