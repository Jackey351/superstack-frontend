import React, { useCallback, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSwapContext } from '../context';
import { AccountInfo, useAccountList } from '../context/useAccountList';
import { TokenChain } from '@/services/OrderService/types';
import { ArrowUpDown } from 'lucide-react';

const AccountAndChainSelector = () => {
  const t = useTranslations();
  const {
    sourceChain,
    targetChain,
    setSourceChain,
    setTargetChain,
    selectedFromAccountAddress,
    setSelectedFromAccountAddress,
    selectedToAccountAddress,
    setSelectedToAccountAddress,
    selectedFromParentAccountAddress,
    setSelectedFromParentAccountAddress,
    selectedToParentAccountAddress,
    setSelectedToParentAccountAddress,
    setSelectedTargetAccountName,
    handleSwitchPayReceive,
  } = useSwapContext();

  const fromAccountList = useAccountList({
    selectedSuperstackEthereumAddress: selectedFromParentAccountAddress,
  });
  const toAccountList = useAccountList({
    selectedSuperstackEthereumAddress: selectedToParentAccountAddress,
  });

  const fullFromAccountList = useMemo<AccountInfo[]>(() => {
    const allAccountList: AccountInfo[] = [];
    for (const account of fromAccountList) {
      allAccountList.push(account);
      if (account.hyperliquidSubAccounts) {
        allAccountList.push(...account.hyperliquidSubAccounts);
      }
    }
    return allAccountList;
  }, [fromAccountList]);
  const fullToAccountList = useMemo<AccountInfo[]>(() => {
    const allAccountList: AccountInfo[] = [];
    for (const account of toAccountList) {
      allAccountList.push(account);
      if (account.hyperliquidSubAccounts) {
        allAccountList.push(...account.hyperliquidSubAccounts);
      }
    }
    return allAccountList;
  }, [toAccountList]);
  const fromAccount = useMemo(
    () =>
      fullFromAccountList.find(
        (account) => account.address === selectedFromAccountAddress,
      ),
    [fullFromAccountList, selectedFromAccountAddress],
  );
  const toAccount = useMemo(
    () =>
      fullToAccountList.find(
        (account) => account.address === selectedToAccountAddress,
      ),
    [fullToAccountList, selectedToAccountAddress],
  );
  const fromChain = useMemo(() => {
    return fromAccount?.supportedTokenSource.find(
      (source) => source.chain === sourceChain,
    );
  }, [fromAccount, sourceChain]);
  const toChain = useMemo(() => {
    return toAccount?.supportedTokenSource.find(
      (source) => source.chain === targetChain,
    );
  }, [toAccount, targetChain]);

  const renderAccountItem = useCallback((account: AccountInfo) => {
    return (
      <SelectItem
        key={account.address}
        value={account.address}
        className="rounded-lg py-3"
      >
        <div className="flex items-center gap-2">
          {account.avatar}
          <span>{account.name}</span>
        </div>
      </SelectItem>
    );
  }, []);

  useEffect(() => {
    if (fromAccount) {
      setSelectedFromParentAccountAddress(
        fromAccount.parentAddress ?? fromAccount.address,
      );
    }
  }, [fromAccount, fullFromAccountList, setSelectedFromParentAccountAddress]);
  useEffect(() => {
    if (toAccount) {
      setSelectedToParentAccountAddress(
        toAccount.parentAddress ?? toAccount.address,
      );
      setSelectedTargetAccountName(toAccount.name);
    }
  }, [
    toAccount,
    fullToAccountList,
    setSelectedToParentAccountAddress,
    setSelectedTargetAccountName,
  ]);

  return (
    <div className="mt-3 flex flex-col">
      <div className="flex flex-col gap-2">
        <div className="text-xs text-slate-500">{t('From')}</div>
        <div className="flex w-full items-center gap-2">
          <Select
            value={selectedFromAccountAddress}
            onValueChange={setSelectedFromAccountAddress}
          >
            <SelectTrigger className="bg-white-300 border-white-200 hover:bg-white-400 flex-1">
              <SelectValue>
                <div className="flex items-center gap-2">
                  {fromAccount?.avatar}
                  <span>{fromAccount?.name}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent side="bottom" className="max-h-[200px]">
              {fromAccountList.map((account) => {
                const mainAccount = renderAccountItem(account);
                const subAccounts = (account.hyperliquidSubAccounts ?? [])?.map(
                  (subAccount) => renderAccountItem(subAccount),
                );
                return (
                  <React.Fragment key={account.address}>
                    {mainAccount}
                    {subAccounts.length > 0 && (
                      <div className="pl-2 text-xs text-slate-500">
                        {t('Sub Accounts')}
                      </div>
                    )}
                    {subAccounts}
                    {subAccounts.length > 0 && (
                      <SelectSeparator className="bg-white-100" />
                    )}
                  </React.Fragment>
                );
              })}
            </SelectContent>
          </Select>
          <Select
            value={sourceChain}
            onValueChange={(value) => setSourceChain(value as TokenChain)}
          >
            <SelectTrigger className="bg-white-300 border-white-200 hover:bg-white-400 flex-1">
              <SelectValue>
                <div className="flex items-center gap-2">
                  {fromChain?.avatar}
                  <span>{fromChain?.name}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent side="bottom" className="max-h-[200px]">
              {fromAccount?.supportedTokenSource.map((source) => (
                <SelectItem key={source.chain} value={source.chain}>
                  <div className="flex items-center gap-2 rounded-lg py-1">
                    {source.avatar}
                    <span>{source.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center">
        <ArrowUpDown
          className="text-brand-primary/90 hover:text-brand-primary size-4 shrink-0 grow-0 basis-4 cursor-pointer transition-colors duration-200"
          onClick={handleSwitchPayReceive}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-xs text-slate-500">{t('To')}</div>
        <div className="flex items-center gap-2">
          <Select
            value={selectedToAccountAddress}
            onValueChange={setSelectedToAccountAddress}
          >
            <SelectTrigger className="bg-white-300 border-white-200 hover:bg-white-400 flex-1">
              <SelectValue>
                <div className="flex items-center gap-2">
                  {toAccount?.avatar}
                  <span>{toAccount?.name}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent side="bottom" className="max-h-[200px]">
              {toAccountList.map((account) => {
                const mainAccount = renderAccountItem(account);
                const subAccounts = (account.hyperliquidSubAccounts ?? [])?.map(
                  (subAccount) => renderAccountItem(subAccount),
                );
                return (
                  <React.Fragment key={account.address}>
                    {mainAccount}
                    {subAccounts.length > 0 && (
                      <div className="pl-2 text-xs text-slate-500">
                        {t('Sub Accounts')}
                      </div>
                    )}
                    {subAccounts}
                    {subAccounts.length > 0 && (
                      <SelectSeparator className="bg-white-100" />
                    )}
                  </React.Fragment>
                );
              })}
            </SelectContent>
          </Select>
          <Select
            value={targetChain}
            onValueChange={(value) => setTargetChain(value as TokenChain)}
          >
            <SelectTrigger className="bg-white-300 border-white-200 hover:bg-white-400 flex-1">
              <SelectValue>
                <div className="flex items-center gap-2">
                  {toChain?.avatar}
                  <span>{toChain?.name}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent side="bottom" className="max-h-[200px]">
              {toAccount?.supportedTokenSource.map((source) => (
                <SelectItem key={source.chain} value={source.chain}>
                  <div className="flex items-center gap-2 rounded-lg py-1">
                    {source.avatar}
                    <span>{source.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default AccountAndChainSelector;
