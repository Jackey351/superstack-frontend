import React, { FC, useMemo } from 'react';
import TokenIcon from '../../components/TokenIcon';
import { ChevronRight } from 'lucide-react';
import { AccountToken } from '../../context/useAccountTokenList';
import {
  useWithdrawStep,
  useWithdrawToType,
  WithdrawToType,
  WithdrawStep,
  WithdrawSteps as WithdrawToCryptoSteps,
  WithdrawToBankAccountSteps,
  WithdrawToCoinbaseSteps,
  useSelectTokenView,
  SelectTokenView,
} from '@/components/WithdrawToModal/store';
import { formatNumber } from '@/components/DisplayNumber';

const TokenSelect: FC<{
  selectedToken: AccountToken | null;
  forWithdraw?: boolean;
  hyperliquidWithdrawAllowance?: number;
}> = ({ selectedToken, forWithdraw, hyperliquidWithdrawAllowance }) => {
  const { setStep } = useWithdrawStep();
  const [withdrawToType] = useWithdrawToType();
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

  const selectTokenStepIndex = useMemo(
    () => steps.indexOf(WithdrawStep.SELECT_TOKEN),
    [steps],
  );

  const handleClick = () => {
    if (
      // withdrawToType === WithdrawToType.FIAT ||
      selectTokenStepIndex === -1
    ) {
      return;
    }

    setSelectTokenView(SelectTokenView.TOKEN);
    setStep(selectTokenStepIndex);
  };

  const symbol = selectedToken?.displaySymbol || selectedToken?.symbol;

  return (
    <div className="mt-8" onClick={handleClick}>
      <div className="w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200">
        <TokenIcon token={selectedToken} size={28} />
        {symbol && (
          <div className="flex h-full flex-col justify-between">
            <span className="text-sm">
              {selectedToken?.displaySymbol || selectedToken?.name}
            </span>
            <span className="text-xs text-slate-500">
              {hyperliquidWithdrawAllowance !== undefined &&
              (forWithdraw && selectedToken?.withdrawable
                ? selectedToken?.withdrawable
                : selectedToken?.displayAmount)
                ? formatNumber({
                    amount: Math.min(
                      hyperliquidWithdrawAllowance,
                      Number(
                        forWithdraw && selectedToken?.withdrawable
                          ? selectedToken?.withdrawable
                          : selectedToken?.displayAmount,
                      ),
                    ),
                    decimalsCount: 2,
                    thousandSeparated: true,
                  })
                : forWithdraw && selectedToken?.withdrawable
                  ? selectedToken?.withdrawable
                  : selectedToken?.displayAmount}{' '}
              {symbol} available
            </span>
          </div>
        )}
        {
          // withdrawToType !== WithdrawToType.FIAT &&
          selectTokenStepIndex !== -1 && (
            <ChevronRight className="ml-auto size-4 text-slate-500" />
          )
        }
      </div>
    </div>
  );
};

export default TokenSelect;
