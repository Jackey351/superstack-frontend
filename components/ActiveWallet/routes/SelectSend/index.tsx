import { Input } from '@/components/ui/input';
import {
  SelectTokenView,
  useSelectedToken,
  useSelectNetworkType,
  useSelectTokenView,
  useWithdrawStep,
  useWithdrawToType,
  WithdrawStep,
  WithdrawToBankAccountSteps,
  WithdrawToCoinbaseSteps,
  WithdrawSteps as WithdrawToCryptoSteps,
  WithdrawToType,
} from '@/components/WithdrawToModal/store';
// import { isHyperliquidUSDC } from '@/constants';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import TokenCard from '../../components/TokenCard';
import { AccountToken } from '../../context/useAccountTokenList';
import { useAccountTokenList } from '../../hooks/use-account-token-list';
import { getSupportedTokens } from '../Send/tokenSupport';
import { useTranslations } from 'next-intl';
import { useAtomValue } from 'jotai';
import { cryptoTokenListAtom } from '../../atoms';

const SelectSend = () => {
  const [search, setSearch] = useState('');
  const t = useTranslations();
  const { tokenList } = useAccountTokenList();
  const [withdrawToType] = useWithdrawToType();
  const [, setSelectedToken] = useSelectedToken();
  const [networkType] = useSelectNetworkType();
  const isCoinbase = withdrawToType === WithdrawToType.COINBASE;
  const isFiatOrCoinbase = withdrawToType === WithdrawToType.FIAT || isCoinbase;
  const cryptoTokenList = useAtomValue(cryptoTokenListAtom);
  const { setStep } = useWithdrawStep();
  const [, setSelectTokenView] = useSelectTokenView();

  const steps = useMemo(() => {
    switch (withdrawToType) {
      case WithdrawToType.FIAT:
        return WithdrawToBankAccountSteps;
      case WithdrawToType.COINBASE:
        return WithdrawToCoinbaseSteps;
      default:
        return WithdrawToCryptoSteps;
    }
  }, [withdrawToType]);

  const setAmountStepIndex = useMemo(
    () => steps.indexOf(WithdrawStep.SET_AMOUNT),
    [steps],
  );

  const handleReturnToSetAmount = useCallback(() => {
    if (setAmountStepIndex === -1) {
      return;
    }
    setSelectTokenView(SelectTokenView.NETWORK);
    setStep(setAmountStepIndex);
  }, [setAmountStepIndex, setSelectTokenView, setStep]);

  const handleTokenClick = useCallback(
    (token: AccountToken) => () => {
      setSelectedToken(token);
      handleReturnToSetAmount();
    },
    [handleReturnToSetAmount, setSelectedToken],
  );

  const filteredTokenList = useMemo(() => {
    // if (isFiatOrCoinbase) {
    //   return [tokenList.find((item) => isHyperliquidUSDC(item.address))]
    //     .filter((item) => item !== undefined)
    //     .map((item) => {
    //       return {
    //         available: true,
    //         ...item,
    //       };
    //     });
    // }
    const byNetwork = getSupportedTokens(
      tokenList,
      cryptoTokenList,
      networkType,
      withdrawToType,
    );
    // if (networkType === NetworkType.SOLANA) {
    //   const hype = tokenList.find((item) => item.address === HYPE_MINT);
    //   if (
    //     hype &&
    //     Number(hype.displayAmount) > 0 &&
    //     !byNetwork.some((token) => token.address === hype.address)
    //   ) {
    //     byNetwork.push(hype);
    //   }
    // }

    return byNetwork;
  }, [tokenList, networkType, withdrawToType, cryptoTokenList]);

  const searchTokenList = useMemo(() => {
    return filteredTokenList.filter((token) => {
      if (search) {
        return (
          token.name.toLowerCase().includes(search.toLowerCase()) ||
          token.symbol.toLowerCase().includes(search.toLowerCase()) ||
          token.address.toLowerCase().includes(search.toLowerCase())
        );
      }
      return true;
    });
  }, [filteredTokenList, search]);
  const autoSelectedRef = useRef(false);

  useEffect(() => {
    if (filteredTokenList.length === 0) {
      return;
    }

    if (isCoinbase) {
      if (!autoSelectedRef.current) {
        setSelectedToken(filteredTokenList[0]);
        autoSelectedRef.current = true;
        handleReturnToSetAmount();
      }
      return;
    }

    // if (isFiatOrCoinbase) {
    //   console.log(555);
    //   setSelectedToken(filteredTokenList[0]);
    //   return;
    // }

    setSelectedToken((current) => {
      const availableList = filteredTokenList.filter(
        (token) => token.available,
      );

      if (availableList.length === 0) {
        return null;
      }

      if (!current) {
        if (availableList.length > 0) {
          return filteredTokenList[0];
        }
        return null;
      }

      const stillVisible = availableList.some(
        (token) => token.address === current.address,
      );
      return stillVisible ? current : availableList[0];
    });
  }, [
    filteredTokenList,
    handleReturnToSetAmount,
    isCoinbase,
    isFiatOrCoinbase,
    setSelectedToken,
  ]);

  useEffect(() => {
    if (!isCoinbase) {
      autoSelectedRef.current = false;
    }
  }, [isCoinbase]);

  // const handleSingleTokenSelect = () => {
  //   setSelectedToken(
  //     tokenList.find((item) => isHyperliquidUSDC(item.address)) ?? null,
  //   );
  //   handleReturnToSetAmount();
  // };

  return (
    <div className="flex h-full w-full flex-1 flex-col overflow-hidden">
      {!isCoinbase && (
        <div className="px-3 pt-4">
          <Input
            placeholder={t('Search a token or address')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 bg-black/40"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* {isFiatOrCoinbase && filteredTokenList[0] && (
          <TokenCard
            token={filteredTokenList[0]}
            onClick={isCoinbase ? undefined : handleSingleTokenSelect}
            disabled={isCoinbase}
            forWithdraw={true}
          />
        )} */}
        {/* {isFiatOrCoinbase && filteredTokenList[0] && (
          <p className="mt-2 px-3 text-xs text-slate-500">
            {withdrawToType === WithdrawToType.COINBASE
              ? 'Coinbase withdrawals are limited to USDC only'
              : 'Fiat withdrawals are limited to USDC only'}
          </p>
        )} */}
        {!isCoinbase && (
          <div className="mt-2 flex cursor-pointer flex-col items-center gap-0 overflow-y-auto">
            {searchTokenList
              .filter((token) => token.available)
              .map((token) => (
                <TokenCard
                  key={token.address}
                  token={token}
                  onClick={handleTokenClick(token)}
                  // disabled={
                  //   isFiatOrCoinbase && !isHyperliquidUSDC(token.address)
                  // }
                  forWithdraw={true}
                />
              ))}
            {searchTokenList.filter((token) => !token.available).length > 0 && (
              <div className="w-full pl-5">
                <div className="my-2 text-left text-sm text-slate-500">
                  Tokens below are unavailable for {networkType} withdrawal
                </div>
              </div>
            )}
            {searchTokenList
              .filter((token) => !token.available)
              .map((token) => (
                <TokenCard
                  key={token.address}
                  token={token}
                  onClick={handleTokenClick(token)}
                  disabled={true}
                  forWithdraw={true}
                />
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SelectSend;
