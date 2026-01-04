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
import WalletIcon from '@/public/wallet.svg';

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
    setAmount(((parseFloat(mockTotalDebt) * percentage) / 100).toFixed(6));
    const calculatedAmount = (
      (parseFloat(mockTotalDebt) * percentage) /
      100
    ).toFixed(6);
    setAmount(calculatedAmount);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex flex-col gap-2">
        {/* Amount Input */}
        <div className="rounded-lg border border-white/5 bg-black/40 p-3 pb-2">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs text-slate-500">{t('Repay Amount')}</span>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <WalletIcon className="size-3" />
              <span>{mockBalance}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <input
              type="text"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
              }}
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
                      <PerpsIcon coin="USDC" className="size-5" />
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
                'bg-white-200 border-white-100 hover:bg-white-300 h-8 cursor-pointer rounded-lg border text-sm text-slate-50 transition-colors',
              )}
            >
              {percentage}%
            </button>
          ))}
        </div>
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
