'use client';

import { Button } from '@/components/ui/button';
import IconMetamask from '@/public/icon-metamask.svg';
import IconLighter from '@/public/lighter.svg';
import IconOKX from '@/public/icon-okx-wallet.svg';
import IconPhantom from '@/public/icon-phantom.svg';
// import IconInfo from '@/public/error.svg';
// import IconError from '@/public/error2.svg';
import { FC, useEffect, useMemo } from 'react';
import TxResult from '../ActiveWallet/components/TxResult';
import WalletAvatar from '../ActiveWallet/components/WalletAvatar';
import AmountInput from '../ActiveWallet/routes/Send/AmountInput';
import {
  ChainType,
  NetworkV2,
  selectedChainDetailAtom,
  useActiveWalletAddress,
  useConnectedWalletType,
  // useIsBridgeBalanceInsufficientAtom,
  useNetworkV2,
  useTargetChain,
  useTokenListData,
  WalletType,
} from './store';
import { useDeposit } from './use-deposit';

import { useActiveWallet } from '@/context/wallet';
import { Info } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAtomValue } from 'jotai';
import HyperliquidIcon from '../HyperliquidIcon';
import SelectedToken from './SelectedToken';
import { truthy } from '@/lib/utils';

const Deposit: FC = () => {
  const t = useTranslations();
  const [connectedWalletType] = useConnectedWalletType();
  const [activeWalletAddress] = useActiveWalletAddress();
  const [targetChain, setTargetChain] = useTargetChain();
  const [networkV2] = useNetworkV2();
  // const estimateBridgeTime = useEstimateBridgeTime();
  const fromChain = useAtomValue(selectedChainDetailAtom);
  const { wallet } = useActiveWallet();
  const hyperCoreAddress = wallet?.ethereumAddress;
  const {
    error,
    isLoading,
    txResult,
    showResult,
    selectedToken,
    currentEditing,
    depositButtonDisabled,
    buttonText,
    form,
    handleChangeAmount,
    handleSwitchEditing,
    handleClickMax,
    handleDeposit,
    handleFinish,
    selectedTokenInfo,
    isFreshHyperliquidAccount,
  } = useDeposit();
  const { isLoadTokenBalance } = useTokenListData();
  // const [isBridgeBalanceInsufficient] = useIsBridgeBalanceInsufficientAtom();
  const getWalletIcon = () => {
    switch (connectedWalletType) {
      case WalletType.PHANTOM:
        return <IconPhantom className="size-5 rounded-full" />;
      case WalletType.METAMASK:
        return <IconMetamask className="size-5 rounded-full" />;
      case WalletType.OKX:
        return <IconOKX className="size-5 rounded-full" />;
      default:
        return '';
    }
  };

  const ToChainOptions = [
    selectedToken?.type !== 'layerzero' &&
      selectedToken?.type !== 'hyperevm' && {
        id: ChainType.HYPERCORE,
        name: 'HyperCore (Perps)',
        icon: <HyperliquidIcon className="size-4" />,
      },
    {
      id: ChainType.HYPERCORE_SPOT,
      name: 'HyperCore (Crypto)',
      icon: <HyperliquidIcon className="size-4" />,
    },
  ].filter(truthy);

  const ToChainOptionsByNetworkV2 = [
    {
      id: ChainType.LIGHTER,
      name: 'Lighter (Perps)',
      icon: <IconLighter className="size-4" />,
    },
  ].filter(truthy);

  const selectedToChain = (
    networkV2 === NetworkV2.Hypercore
      ? ToChainOptions
      : ToChainOptionsByNetworkV2
  ).find((option) => option.id === targetChain);

  useEffect(() => {
    if (
      selectedToken?.type === 'layerzero' ||
      selectedToken?.type === 'hyperevm'
    ) {
      setTargetChain(ChainType.HYPERCORE_SPOT);
    } else if (selectedToken?.type === 'hypercore') {
      setTargetChain(ChainType.HYPERCORE);
    }
  }, [selectedToken?.type, setTargetChain]);

  useEffect(() => {
    if (networkV2 === NetworkV2.Lighter) {
      setTargetChain(ChainType.LIGHTER);
    }
  }, [networkV2, setTargetChain]);

  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 5)}...${address.slice(-4)}`;
  };

  const handleChangeWallet = () => {
    dispatchEvent(new Event('change-deposit-wallet'));
  };

  const message = useMemo(() => {
    if (error) {
      return error;
    }
    if (isLoading) {
      return `${t('Depositing')} ${form.watch('core.pay.amountInNative')} ${
        selectedToken?.symbol
      }`;
    }

    return `${form.watch('core.pay.amountInNative')} ${selectedToken?.symbol} ${t('deposited_successfully')}`;
  }, [error, isLoading, form, selectedToken, t]);

  if (showResult) {
    return (
      <div className="flex w-full flex-1 flex-col gap-9 overflow-hidden px-3 py-5">
        <TxResult
          isLoading={isLoading}
          message={message}
          error={error}
          chain={txResult?.chain ?? 'solana'}
          type="deposit"
          onClose={handleFinish}
          onTryAgain={handleDeposit}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Amount Input Section */}
      <div className="flex h-28 flex-col items-center justify-center gap-4">
        <AmountInput
          form={form}
          handleChangeAmount={handleChangeAmount}
          handleClickMax={handleClickMax}
          currentEditing={currentEditing}
          handleSwitchEditing={handleSwitchEditing}
          tokenSymbol={selectedToken?.symbol ?? ''}
          tokenDecimals={selectedToken?.decimals ?? 0}
        />
      </div>
      {/* Token Selection */}
      <div className="w-full space-y-4">
        <SelectedToken
          selectedToken={selectedToken ?? null}
          loading={isLoadTokenBalance}
        />
      </div>
      {/* Sender Address */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <label className="">{t('Sender')}</label>
          </div>

          <div className="border-white-100 flex h-12 items-center gap-2 rounded-lg border bg-black/40 p-3">
            {fromChain?.icon}
            <div className="flex-1">
              <span className="text-sm text-slate-50">
                <span>{fromChain?.name}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex h-4 cursor-pointer items-center justify-end">
            <span
              className="text-brand-primary bg-brand-primary/10 rounded-lg px-2 py-0.5 text-xs hover:opacity-80"
              onClick={handleChangeWallet}
            >
              {t('Change')}
            </span>
          </div>
          <div className="border-white-100 flex h-12 items-center gap-2 rounded-lg border bg-black/40 p-3">
            {getWalletIcon()}
            <div className="flex-1">
              <span className="text-sm text-slate-50">
                {formatAddress(activeWalletAddress)}
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* receiver address */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <label className="">{t('Receiver (My Account)')}</label>
          </div>

          <Select
            value={targetChain || ChainType.HYPERCORE}
            onValueChange={(value) => setTargetChain(value as ChainType)}
          >
            <SelectTrigger className="border-white-100 bg-white-300 h-14! w-full flex-1 items-center! hover:bg-white/8">
              <SelectValue>
                <div className="flex h-full flex-col items-start justify-center text-sm">
                  {targetChain && (
                    <div className="flex items-center gap-1">
                      {selectedToChain?.icon}
                      <span>{selectedToChain?.name}</span>
                    </div>
                  )}
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="border-white-100 backdrop-blur-[50px]">
              {(networkV2 === NetworkV2.Hypercore
                ? ToChainOptions
                : ToChainOptionsByNetworkV2
              ).map((chain) => (
                <SelectItem
                  key={chain.id}
                  value={chain.id}
                  className="flex h-10! items-center!"
                >
                  <div className="flex items-center gap-2">
                    {chain.icon}
                    <div className="flex flex-col items-start">
                      <span className="text-[15px]">{chain.name}</span>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <label className="opacity-0">{t('To')}</label>
          </div>
          <div className="border-white-100 flex h-12 items-center gap-3 rounded-lg border bg-black/40 p-3">
            <div className="flex-1">
              <span className="flex items-center gap-1 gap-2 text-sm text-slate-50">
                <WalletAvatar className="size-5" />
                {formatAddress(
                  targetChain === ChainType.HYPERCORE ||
                    targetChain === ChainType.HYPERCORE_SPOT ||
                    targetChain === ChainType.LIGHTER
                    ? (hyperCoreAddress ?? '')
                    : (wallet?.solanaAddress ?? ''),
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* <div className="flex items-center gap-2">
          <Info className="size-3 text-slate-500" />
          <span className="text-xs text-slate-500">
            {t('Solana_transfer_time_deposit', {
              time: estimateBridgeTime,
            })}
          </span>
        </div> */}
      <div className="flex flex-col gap-2">
        {isFreshHyperliquidAccount && (
          <div className="flex items-center gap-2">
            <Info className="size-3 text-slate-500" />
            <span className="text-xs text-slate-500">
              {t('Hyperliquid_charges_a_one_time_1USDC_account_creation_fee')}
            </span>
          </div>
        )}
        {/* {selectedToken?.type !== 'layerzero' && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Info className="size-3 text-slate-500" />
            <label>{t('Bridge Fee')}</label>
          </div>
        )} */}
        {/* {isBridgeBalanceInsufficient !== null &&
          networkV2 === NetworkV2.Hypercore && (
            <div className="flex items-start gap-1.5 text-xs text-slate-500">
              <div className="flex h-4 items-center">
                <IconInfo className="size-3" />
              </div>
              {t(
                isBridgeBalanceInsufficient
                  ? fromChain?.id === ChainType.ARBITRUM
                    ? 'slow_bridge_tip_Arbitrum'
                    : 'slow_bridge_tip'
                  : fromChain?.id === ChainType.ARBITRUM
                    ? 'fast_bridge_tip_Arbitrum'
                    : 'fast_bridge_tip',
              )}
            </div>
          )} */}
        {selectedTokenInfo?.type === 'layerzero' && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Info className="size-3 text-slate-500" />
            <label>
              <span className="font-mono text-[11px]">
                ~{selectedTokenInfo?.depositEtaString} {t('bridge time')}
              </span>
            </label>
          </div>
        )}
      </div>
      <Button
        onClick={handleDeposit}
        disabled={depositButtonDisabled || isLoading}
        className="bg-brand-primary/80 hover:bg-brand-primary h-10 w-full rounded-full text-slate-50 disabled:opacity-50"
      >
        {buttonText}
      </Button>
    </div>
  );
};

export default Deposit;
