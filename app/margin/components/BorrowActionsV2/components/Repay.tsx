import React, { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { useBorrowActionsContext } from '../context';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { useAtomValue } from 'jotai';
import { tokenListAtom } from '@/components/ActiveWallet/atoms';
import PerpsIcon from '@/components/PerpsIcon';

const PERCENTAGE_OPTIONS = [25, 50, 75, 100];

const Repay = () => {
  const t = useTranslations();
  const {
    buttonStatus,
    handlers,
    repaySelectedToken,
    setRepaySelectedTokenId,
  } = useBorrowActionsContext();
  const tokenList = useAtomValue(tokenListAtom);
  const [amount, setAmount] = useState('');
  const [selectedPercentage, setSelectedPercentage] = useState<number | null>(
    null,
  );

  // Mock data
  const mockBalance = '150.42';
  const mockTotalDebt = '50.008421';
  const mockRemainingDebt = '50.008421';

  const availableTokens = useMemo(() => {
    return [
      { id: 'usdc-spot', name: 'USDC (Spot)', symbol: 'USDC' },
      { id: 'usdc-perps', name: 'USDC (Perps)', symbol: 'USDC' },
    ];
  }, []);

  const [selectedToken, setSelectedToken] = useState(availableTokens[0]);

  useEffect(() => {
    const realTokens = tokenList.filter(
      (token) => token.isHyperPerpsUSDC || token.isHyperSpotUSDC,
    );
    if (realTokens.length > 0 && !repaySelectedToken) {
      setRepaySelectedTokenId(realTokens[0].id);
    }
  }, [tokenList, repaySelectedToken, setRepaySelectedTokenId]);

  const handlePercentageClick = (percentage: number) => {
    setSelectedPercentage(percentage);
    const calculatedAmount = (
      (parseFloat(mockTotalDebt) * percentage) /
      100
    ).toFixed(6);
    setAmount(calculatedAmount);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Amount Input */}
      <div className="rounded-lg border border-white/5 bg-black/40 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-slate-500">{t('Repay Amount')}</span>
          <div className="flex items-center gap-1 text-sm text-slate-500">
            <span>⊟</span>
            <span>{mockBalance}</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <input
            type="text"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setSelectedPercentage(null);
            }}
            placeholder="0"
            className="w-full bg-transparent text-2xl text-slate-50 outline-none placeholder:text-slate-600"
          />
          <Select
            value={selectedToken.id}
            onValueChange={(value) => {
              const token = availableTokens.find((t) => t.id === value);
              if (token) setSelectedToken(token);
            }}
          >
            <SelectTrigger className="h-auto w-auto gap-2 border-none bg-transparent p-0 text-base focus:ring-0">
              <div className="flex items-center gap-2">
                <PerpsIcon coin="USDC" className="size-6" />
                <span className="text-slate-50">{selectedToken.name}</span>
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

      {/* Percentage Buttons */}
      <div className="grid grid-cols-4 gap-2">
        {PERCENTAGE_OPTIONS.map((percentage) => (
          <button
            type="button"
            key={percentage}
            onClick={() => handlePercentageClick(percentage)}
            className={cn(
              'rounded-lg border border-white/10 py-2 text-sm transition-colors',
              selectedPercentage === percentage
                ? 'border-[#0092ff] bg-[#0092ff]/10 text-[#0092ff]'
                : 'text-slate-400 hover:border-white/20',
            )}
          >
            {percentage}%
          </button>
        ))}
      </div>

      {/* Info Rows */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">{t('Total Debt')}</span>
          <span className="text-sm text-slate-50">{mockTotalDebt} USDC</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">{t('Remaining Debt')}</span>
          <span className="text-sm text-slate-50">
            {mockRemainingDebt} USDC
          </span>
        </div>
      </div>

      {/* Repay Button */}
      <Button
        variant="default"
        disabled={buttonStatus.disabled || handlers.isLoading || !amount}
        className="w-full rounded-full"
        size="lg"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          handlers.handleRepay();
        }}
      >
        {t('Repay')}
      </Button>
    </div>
  );
};

export default Repay;
