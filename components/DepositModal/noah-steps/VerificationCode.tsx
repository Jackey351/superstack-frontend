'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle } from 'lucide-react';
import { NoahStep, useNoahStep } from '../store';

export default function VerificationCode() {
  const [, setNoahStep] = useNoahStep();
  const [codes, setCodes] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Mock phone number
  const phoneNumber = '+12749283300';

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleInputChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newCodes = [...codes];
      newCodes[index] = value;
      setCodes(newCodes);

      // Auto-focus next input
      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !codes[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = codes.join('');
    if (code.length === 6) {
      setIsLoading(true);

      // Simulate API call to verify code
      setTimeout(() => {
        setIsLoading(false);
        setIsSuccess(true);
      }, 2000);
    }
  };

  const handleResendCode = () => {
    setCountdown(30);
    setCodes(['', '', '', '', '', '']);
    inputRefs.current[0]?.focus();
  };

  const handleDone = () => {
    setNoahStep(NoahStep.VIRTUAL_BANK_ACCOUNTS);
  };

  const isCodeComplete = codes.every((code) => code !== '');

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 p-8 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-500">
          <CheckCircle className="h-10 w-10 text-slate-50" />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-slate-50">
            KYC Successful!
          </h2>
          <p className="text-slate-400">
            Proceed to view virtual account details
          </p>
        </div>

        <Button
          variant="default"
          className="h-12 w-full max-w-md"
          onClick={handleDone}
        >
          Done
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="text-center">
        <p className="text-sm text-slate-400">
          We just sent a code to {phoneNumber}
        </p>
      </div>

      {/* Code Input Fields */}
      <div className="flex justify-center gap-2">
        {codes.map((code, index) => (
          <Input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            value={code}
            onChange={(e) => handleInputChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className="bg-dark-800 border-dark-700 h-12 w-12 text-center text-lg text-white"
            maxLength={1}
            type="text"
            inputMode="numeric"
          />
        ))}
      </div>

      {/* Countdown */}
      <div className="text-center">
        <p className="text-sm text-slate-400">
          {countdown > 0 ? (
            <>
              {String(Math.floor(countdown / 60)).padStart(2, '0')}:
              {String(countdown % 60).padStart(2, '0')} to resend code
            </>
          ) : (
            <button
              onClick={handleResendCode}
              className="text-brand-primary hover:text-brand-primary-hover underline"
            >
              Resend code
            </button>
          )}
        </p>
      </div>

      {/* Verify Button */}
      <Button
        variant="default"
        className="h-12 w-full"
        onClick={handleVerify}
        disabled={!isCodeComplete || isLoading}
      >
        {isLoading ? 'Verifying...' : 'Next'}
      </Button>
    </div>
  );
}
