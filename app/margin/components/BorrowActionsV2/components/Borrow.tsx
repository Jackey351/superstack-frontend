import React, { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useBorrowActionsContext } from '../context';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import PerpsIcon from '@/components/PerpsIcon';

const Borrow = () => {
  const t = useTranslations();
  const { buttonStatus, handlers } = useBorrowActionsContext();
  const [amount, setAmount] = useState('');

  // Mock data
  const mockAvailableToBorrow = '20.18';
  const mockBorrowed = '50.34';
  const mockHourlyInterestRate = '1.424%';
  const mockAnnualizedInterestRate = '1.424%';

  const availableTokens = useMemo(() => {
    return [
      { id: 'usdc-spot', name: 'USDC (Spot)', symbol: 'USDC' },
      { id: 'usdc-perps', name: 'USDC (Perps)', symbol: 'USDC' },
    ];
  }, []);

  const [selectedToken, setSelectedToken] = useState(availableTokens[0]);

  const handleMaxClick = () => {
    setAmount(mockAvailableToBorrow);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Amount Input */}
      <div className="rounded-lg border border-white/5 bg-black/40 p-3 pb-2">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs text-slate-500">{t('Borrow Amount')}</span>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">{mockAvailableToBorrow}</span>
            <button
              type="button"
              onClick={handleMaxClick}
              className="bg-brand-primary/10 text-brand-primary rounded px-2 py-0.5 text-xs"
            >
              {t('Max')}
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className="w-full bg-transparent text-xl text-slate-50 outline-none placeholder:text-slate-500"
          />
          <Select
            value={selectedToken.id}
            onValueChange={(value) => {
              const token = availableTokens.find((t) => t.id === value);
              if (token) setSelectedToken(token);
            }}
          >
            <SelectTrigger className="h-auto w-auto gap-2 border-none bg-transparent p-0 text-base hover:bg-transparent focus:ring-0">
              <div className="flex items-center gap-2">
                <PerpsIcon coin="USDC" className="size-5" />
                <span className="text-lg text-slate-50">
                  {selectedToken.name}
                </span>
              </div>
            </SelectTrigger>
            <SelectContent align="end">
              {availableTokens.map((token) => (
                <SelectItem key={token.id} value={token.id}>
                  <div className="flex items-center gap-2">
                    <PerpsIcon coin="USDC" className="size-4" />
                    <span>{token.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Info Rows */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">{t('Borrowed')}</span>
          <span className="text-sm text-slate-50">{mockBorrowed} USDC</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">
            {t('Available to Borrow')}
          </span>
          <span className="text-sm text-slate-50">
            {mockAvailableToBorrow} USDC
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">
            {t('Hourly Interest Rate')}
          </span>
          <span className="text-sm text-slate-50">
            {mockHourlyInterestRate}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">
            {t('Annualized Interest Rate')}
          </span>
          <span className="text-sm text-slate-50">
            {mockAnnualizedInterestRate}
          </span>
        </div>
      </div>

      {/* Borrow Button */}
      <Button
        variant="default"
        disabled={buttonStatus.disabled || handlers.isLoading || !amount}
        className="w-full rounded-full"
        size="lg"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          handlers.handleBorrow();
        }}
      >
        {t('Borrow')}
      </Button>
    </div>
  );
};

export default Borrow;
