'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Camera } from 'lucide-react';
import { NoahStep, useNoahStep } from '../store';

export default function LivenessCheck() {
  const [, setNoahStep] = useNoahStep();

  const handleNext = async () => {
    setNoahStep(NoahStep.PERSONAL_DETAILS);
  };

  return (
    <div className="flex flex-col items-center justify-center gap-8 p-8 text-center">
      {/* Camera Icon */}
      <div className="bg-dark-800 flex h-20 w-20 items-center justify-center rounded-full">
        <Camera className="h-10 w-10 text-slate-400" />
      </div>

      {/* Main Message */}
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-medium text-white">
          To continue the verification, we need access to your device&apos;s
          camera
        </h3>

        <p className="max-w-md text-sm leading-relaxed text-slate-400">
          Give your browser a permission to use your camera by clicking the
          &apos;Allow&apos; button in the window in upper left corner.
        </p>
      </div>

      {/* Next Button */}
      <Button
        variant="default"
        className="h-12 w-full max-w-md"
        onClick={handleNext}
      >
        Next
      </Button>
    </div>
  );
}
