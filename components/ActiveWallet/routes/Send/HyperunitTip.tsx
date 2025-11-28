import { useHyperunitEstimateFees } from '@/components/DepositModal/select-chain/useHyperunitEstimateFees';
import { Info } from 'lucide-react';
import { useMemo } from 'react';

export const getMinWithdrawal = (symbol?: string) => {
  switch (symbol) {
    case 'UUUSPX':
      return { minWithdrawal: `20 UUSPX`, minWithdrawalAmount: 20 };
    case 'UBONK':
      return { minWithdrawal: `1000000 BONK`, minWithdrawalAmount: 1000000 };
    case 'UPUMP':
      return { minWithdrawal: `8000 PUMP`, minWithdrawalAmount: 8000 };
    case 'UFART':
      return { minWithdrawal: `20 FART`, minWithdrawalAmount: 20 };
    case 'UBTC':
      return { minWithdrawal: `0.002 BTC`, minWithdrawalAmount: 0.002 };
    case 'USOL':
      return { minWithdrawal: `0.2 SOL`, minWithdrawalAmount: 0.2 };
    case 'UETH':
      return { minWithdrawal: `0.05 ETH`, minWithdrawalAmount: 0.05 };
    default:
      return null;
  }
};

export const HyperunitTip = ({ symbol }: { symbol?: string }) => {
  const { data: estimateFees, isLoading } = useHyperunitEstimateFees();

  const feeData = useMemo(() => {
    if (!estimateFees) return undefined;
    switch (symbol) {
      case 'UUUSPX':
      case 'UBONK':
      case 'UPUMP':
      case 'UFART':
        return {
          fee: Number(estimateFees?.['spl-withdrawalFee']),
          minutes: Number(estimateFees?.['spl-withdrawalEta']),
        };
      case 'USOL':
        return {
          fee: Number(estimateFees?.['solana-withdrawalFee']),
          minutes: Number(estimateFees?.['solana-withdrawalEta']),
        };
      case 'UETH':
        return {
          fee: Number(estimateFees?.['ethereum-withdrawalFee']),
          minutes: Number(estimateFees?.['ethereum-withdrawalEta']),
        };
      case 'UBTC':
        return {
          fee: Number(estimateFees?.['bitcoin-withdrawalFee']),
          minutes: Number(estimateFees?.['bitcoin-withdrawalEta']),
        };
    }
  }, [estimateFees, symbol]);

  const minWithdrawal = useMemo(() => {
    return getMinWithdrawal(symbol)?.minWithdrawal;
  }, [symbol]);

  return (
    <div>
      {minWithdrawal && (
        <div className="mt-4 flex gap-2 text-xs text-slate-500">
          <div className="mt-0.5">
            <Info width={12} height={12} />
          </div>
          There is a minimum withdrawal of {minWithdrawal}.
        </div>
      )}
      <div className="mt-2 flex gap-2 text-slate-500">
        <div className="mt-0.5">
          <Info width={12} height={12} />
        </div>
        <div className="text-xs">
          Funds should arrive after{' '}
          {feeData?.minutes && !isLoading ? `~${feeData.minutes}` : '-'}{' '}
          minutes. This service is provided by Unit Protocol, an independent
          third-party. Unit Protocol charges an estimated fee of{' '}
          {feeData?.fee && !isLoading ? `~$${feeData.fee.toFixed(2)}` : '-'}.
        </div>
      </div>
    </div>
  );
};
