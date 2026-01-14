import TokenAvatar from '@/components/TokenAvatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAtom, useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import TokenIcon from '../../ActiveWallet/components/TokenIcon';
import { AccountToken } from '../../ActiveWallet/context/useAccountTokenList';
import {
  ChainType,
  FromChainOptions,
  FromChainOptionsByLighter,
  NetworkV2,
  networkV2Atom,
  selectedChainDetailAtom,
  selectedTokenIdAtom,
  selectedTokenInfoAtom,
  selectedTokenListAtom,
  useSelectedChain,
} from '../store';
// import { cryptoTokenListAtom } from '@/components/ActiveWallet/atoms';

export const SelectChain = () => {
  const t = useTranslations();
  const [selectedChain, setSelectedChain] = useSelectedChain();
  const [_selectedToken, setSelectedToken] = useAtom(selectedTokenIdAtom);
  const [networkV2] = useAtom(networkV2Atom);
  const selectedFromChain = useAtomValue(selectedChainDetailAtom);
  const tokenList = useAtomValue(selectedTokenListAtom);
  // const cryptoTokenList = useAtomValue(cryptoTokenListAtom)?.filter(
  //   (token) => token.symbol !== 'SOL',
  // );
  const selectedToken = useAtomValue(selectedTokenInfoAtom);
  // const selectedTokenForHypercore = [
  //   ...(tokenList ? tokenList : []),
  //   ...cryptoTokenList,
  // ].find((token) => token.id === _selectedToken) ?? {
  //   id: 'All Tokens',
  //   imageUrl: '/all_token.svg',
  //   name: 'All Tokens',
  //   symbol: 'All Tokens',
  // };
  const selectedTokenForHypercore = {
    id: 'All Tokens',
    imageUrl: '/all_token.svg',
    name: 'All Tokens',
    symbol: 'All Tokens',
  };
  const finalSelectedToken =
    selectedChain === ChainType.HYPERCORE
      ? selectedTokenForHypercore
      : selectedToken;

  return (
    <div className="flex w-full items-center gap-2">
      <div className="flex flex-1 flex-col gap-1">
        <span className="text-[13px] text-slate-500">
          {t('Sender Network')}:
        </span>
        <Select
          value={selectedChain || ChainType.SOLANA}
          onValueChange={(value) => setSelectedChain(value as ChainType)}
        >
          <SelectTrigger className="border-white-100 bg-white-300 w-full flex-1 items-center! py-2 hover:bg-white/8">
            <SelectValue>
              <div className="flex h-full flex-col items-start justify-center gap-0.5">
                {selectedChain && (
                  <div className="flex items-center gap-1.5 text-sm">
                    {selectedFromChain?.icon}
                    <span>{selectedFromChain?.name}</span>
                  </div>
                )}
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="border-white-100 backdrop-blur-[50px]">
            {(networkV2 === NetworkV2.Hypercore
              ? FromChainOptions
              : FromChainOptionsByLighter
            ).map((chain) => (
              <SelectItem
                key={chain.id}
                value={chain.id}
                className="flex h-10! items-center!"
              >
                <div className="flex items-center gap-2">
                  {chain.icon}
                  <div className="flex flex-col items-start">
                    <span className="text-sm">{chain.name}</span>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <span className="text-[13px] text-slate-500">{t('Token')}:</span>
        <Select
          value={finalSelectedToken?.id}
          onValueChange={(value) => {
            setSelectedToken(value === 'All Tokens' ? '' : value);
          }}
        >
          <SelectTrigger className="border-white-100 bg-white-300 w-full flex-1 items-center! py-2 hover:bg-white/8">
            <SelectValue>
              <div className="flex h-full flex-col items-start justify-center">
                <div className="flex items-center gap-1.5 text-sm">
                  <TokenAvatar
                    tokenMint={''}
                    src={finalSelectedToken?.imageUrl}
                    alt={finalSelectedToken?.name}
                    imageWrapperStyle={{
                      width: 16,
                      height: 16,
                      flex: `0 0 16px`,
                    }}
                  />
                  <span>{finalSelectedToken?.symbol}</span>
                </div>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="border-white-100 backdrop-blur-[50px]">
            {selectedChain === ChainType.HYPERCORE && (
              <SelectItem
                className="flex h-10! items-center!"
                value="All Tokens"
              >
                <div className="flex items-center gap-2">
                  <TokenAvatar
                    tokenMint={''}
                    src={'/all_token.svg'}
                    alt={'All Tokens'}
                    imageWrapperStyle={{
                      width: 16,
                      height: 16,
                      flex: `0 0 16px`,
                    }}
                  />
                  <div className="flex flex-col items-start">
                    <span className="text-sm">{t('All Tokens')}</span>
                  </div>
                </div>
              </SelectItem>
            )}
            {(selectedChain === ChainType.HYPERCORE ? [] : tokenList)?.map(
              (token) => (
                <SelectItem
                  key={token.id}
                  value={token.id}
                  className="flex h-10! items-center!"
                >
                  <div className="flex items-center gap-2">
                    <TokenIcon
                      token={token as unknown as AccountToken}
                      size={16}
                    />
                    <div className="flex flex-col items-start">
                      <span className="text-sm">{token.symbol}</span>
                    </div>
                  </div>
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
