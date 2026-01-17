import React, { FC, useCallback } from 'react';
import TokenCard from '../../ActiveWallet/components/TokenCard';
// import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useSwapContext } from '@/components/SwapModal/context';
import { SwapModalStep } from '../context/types';
import { TransferableToken } from '../context/useTokenList';
import { TokenChain } from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';

const TokenSelect: FC = () => {
  const t = useTranslations();
  // const [search, setSearch] = useState('');
  const {
    transferableTokenList,
    setSelectedToken,
    setCurrentStep,
    sourceChain,
    targetChain,
  } = useSwapContext();

  const handleTokenClick = useCallback(
    (token: TransferableToken) => () => {
      setSelectedToken(token);
      setCurrentStep(SwapModalStep.Swap);
    },
    [setSelectedToken, setCurrentStep],
  );

  let source = '';
  let target = '';
  if (sourceChain === TokenChain.HyperPerps) {
    source = 'Perps';
    target = 'Spot/Perps';
  } else if (sourceChain === TokenChain.HyperCore) {
    source = 'Spot';
    if (targetChain === TokenChain.HyperPerps) {
      target = 'Perps';
    } else if (targetChain === TokenChain.HyperCore) {
      target = 'Spot';
    }
  }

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
          {transferableTokenList.enabled.map((token) => (
            <TokenCard
              key={token.id}
              token={{
                chain: token.chain,
                address: token.id,
                name: token.name,
                symbol: token.symbol,
                displayAmount: token.amountInNative,
                amountUSD: token.amountInUSD,
                imageUrl: token.imageUrl,
              }}
              onClick={handleTokenClick(token)}
              amountTooltip={
                token.withdrawableAmountInNative !== token.amountInNative &&
                `${token.withdrawableAmountInNative} ${token.symbol} ${t('available to trade for non-collateral assets or withdraw externally')}`
              }
            />
          ))}
          {transferableTokenList.disabled.length > 0 && (
            <>
              <div className="w-full pl-4">
                <div className="my-2 text-left text-xs text-slate-500">
                  Tokens below are unavailable for {source} to {target} transfer
                </div>
              </div>
              {transferableTokenList.disabled.map((token) => (
                <TokenCard
                  className="opacity-50"
                  key={token.id}
                  token={{
                    chain: token.chain,
                    address: token.id,
                    name: token.name,
                    symbol: token.symbol,
                    displayAmount: token.amountInNative,
                    amountUSD: token.amountInUSD,
                    imageUrl: token.imageUrl,
                  }}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TokenSelect;
