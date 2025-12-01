import React, { FC, useCallback } from 'react';
import TokenCard from '../../ActiveWallet/components/TokenCard';
// import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { AccountToken } from '../../ActiveWallet/context/useAccountTokenList';
import { SwapModalStep, useSwapContext } from '../context';
import { useTranslations } from 'next-intl';

const TokenSelect: FC = () => {
  // const [search, setSearch] = useState('');
  const t = useTranslations();
  const {
    swapableTokenList,
    setSelectedPayToken,
    setSelectedReceiveToken,
    setCurrentStep,
    tokenSelectSide,
  } = useSwapContext();

  const handleTokenClick = useCallback(
    (token: AccountToken) => () => {
      if (tokenSelectSide === 'pay') {
        setSelectedPayToken(token);
      } else {
        setSelectedReceiveToken(token);
      }
      setCurrentStep(SwapModalStep.Swap);
    },
    [
      setSelectedPayToken,
      setSelectedReceiveToken,
      tokenSelectSide,
      setCurrentStep,
    ],
  );

  return (
    <div
      className={cn(
        'inset-0 flex h-[296px] w-full flex-1 flex-col gap-4 overflow-hidden',
      )}
    >
      {/* <div className="relative flex items-center justify-center">
    <span className="text-sm">Select Token</span>
    <ArrowLeft
      className="absolute left-3 size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
      onClick={() => setOpen(false)}
    />
  </div> */}
      <div className="flex flex-1 flex-col overflow-hidden px-3">
        {/* <Input
      placeholder="Search a token or address"
      value={search}
      className="shrink-0"
      onChange={(e) => setSearch(e.target.value)}
    /> */}
        <div className="-mx-3 flex flex-col items-center gap-0 overflow-y-auto">
          {swapableTokenList.length === 0 ? (
            <div className="mt-10 text-sm text-slate-500">
              {t('No results found')}
            </div>
          ) : (
            swapableTokenList.map((token) => (
              <TokenCard
                forWithdraw={true}
                key={token.id}
                token={token}
                onClick={handleTokenClick(token)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TokenSelect;
