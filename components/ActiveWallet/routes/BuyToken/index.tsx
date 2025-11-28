import { ArrowLeft } from 'lucide-react';
import React from 'react';
import SolInput from './SolInput';
import TokenSelect from './TokenSelect';
import { Button } from '@/components/ui/button';
import { useBuyToken } from '../../hooks/use-buy-token';
import ProviderList from './ProviderList';
import { useActiveWallet } from '@/context/wallet';
import WalletSelect from './WalletSelect';
import { useNavigate } from 'react-router';

const BuyToken = () => {
  const navigate = useNavigate();
  const { wallet } = useActiveWallet();
  const {
    amount,
    amountInUsdc,
    handleBuy,
    handleChangeAmount,
    btnDisabled,
    showProviders,
    handleSwitchEditting,
    currentEditting,
  } = useBuyToken();

  return (
    <div className="flex w-full flex-1 flex-col gap-9 overflow-hidden px-3 py-5">
      <div className="relative flex items-center justify-center">
        <div onClick={() => navigate('/')} className="absolute left-0">
          <ArrowLeft className="size-4 text-slate-500 hover:text-slate-50" />
        </div>
        <span className="text-sm">Deposit</span>
      </div>

      {showProviders ? (
        <ProviderList
          amount={amount}
          symbol="SOL"
          address={wallet?.solanaAddress ?? ''}
        />
      ) : (
        <div className="flex flex-col">
          <SolInput
            amount={amount}
            amountInUsdc={amountInUsdc}
            handleChangeAmount={handleChangeAmount}
            handleSwitchEditting={handleSwitchEditting}
            currentEditting={currentEditting}
          />
          <TokenSelect />
          <WalletSelect />
          <Button
            disabled={btnDisabled}
            className="mt-4 w-full rounded-full"
            size="lg"
            onClick={handleBuy}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default BuyToken;
