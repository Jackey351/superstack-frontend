import TokenCard from '@/components/ActiveWallet/components/TokenCard';
import { Input } from '@/components/ui/input';
import { useCallback, useState } from 'react';

import { useAtomValue } from 'jotai';
import { DepositStep, useDepositStep, walletTokenListAtom } from './store';
import { useSelectedDepositToken } from './store/useSelectedDepositToken';
import { useTranslations } from 'next-intl';

const SelectSend = () => {
  const tokenList = useAtomValue(walletTokenListAtom);
  const t = useTranslations();
  const [search, setSearch] = useState('');
  const [, setDepositStep] = useDepositStep();
  const [, setSelectedTokenId] = useSelectedDepositToken();
  const handleTokenClick = useCallback(
    (tokenId: string) => () => {
      setSelectedTokenId(tokenId);
      setDepositStep(DepositStep.DEPOSIT);
    },
    [setDepositStep, setSelectedTokenId],
  );

  return (
    <div className="flex h-full w-full flex-1 flex-col overflow-hidden">
      <div className="px-3 pt-4">
        <Input
          placeholder={t('Search token or address')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 bg-black/40"
        />
      </div>
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="mt-2 flex h-80 cursor-pointer flex-col items-center gap-0 overflow-y-auto">
          {tokenList
            .filter((token) => {
              if (search) {
                return (
                  token.name?.toLowerCase().includes(search.toLowerCase()) ||
                  token.symbol.toLowerCase().includes(search.toLowerCase()) ||
                  token.address?.toLowerCase().includes(search.toLowerCase())
                );
              }
              return true;
            })
            .map((token) => (
              <TokenCard
                key={token.id}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                token={token as any}
                onClick={handleTokenClick(token.id)}
                forWithdraw={false}
              />
            ))}
        </div>
      </div>
    </div>
  );
};

export default SelectSend;
