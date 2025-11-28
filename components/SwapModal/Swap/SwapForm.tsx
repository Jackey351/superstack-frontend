import React from 'react';
import AmountInput from '@/components/AmountInput';
import WalletIcon from '@/public/wallet.svg';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { cn } from '@/lib/utils';
// import Fee from './Fee';
import ArrowUpDown from '@/public/ArrowUpDown.svg';
import numbro from 'numbro';
import { isValidNumber } from '@/lib/isValidNumber';
import { USD_DECIMALS } from '@/constants';
import { useSwapContext } from '../context';
import TokenSelectTrigger from '../TokenSelect/TokenSelectTrigger';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';

const SwapForm = () => {
  const {
    form,
    selectedPayToken,
    selectedReceiveToken,
    disabled,
    payInputHasError,
    receiveInputHasError,
    buttonText,
    payMethod,
    receiveMethod,
    handleSwap,
    handlePayInputChange,
    handleReceiveInputChange,
    handlePayQuickAmountClick,
    // handleReceiveQuickAmountClick,
    handleSwitchPayMethod,
    handleSwitchReceiveMethod,
    handleSwitchPayReceive,
  } = useSwapContext();
  const t = useTranslations();
  const values = form.watch();

  return (
    <div className="flex flex-col">
      <Form {...form}>
        <form className="flex flex-col gap-1.5">
          <AmountInput
            className={cn(
              'border-transparent bg-black/50',
              'focus-within:border-brand-primary/70 gap-3 rounded-xl py-3 transition-colors duration-300',
              payInputHasError &&
                'border-red-500! transition-colors duration-300',
            )}
            inputClassName="text-xl font-sans placeholder:!font-sans placeholder:!text-xl"
            titleClassName="text-xs"
            subtitleClassName="text-xs"
            footerClassName="text-xs"
            subFooterClassName="text-xs"
            title={t('From')}
            subtitle={
              <div className="flex items-center gap-1.5">
                <Button
                  className="h-5! rounded-md px-1.5 text-xs"
                  variant="blue"
                  onClick={(e) => handlePayQuickAmountClick(e, 'half')}
                >
                  {t('Half')}
                </Button>
                <Button
                  className="h-5! rounded-md px-1.5 text-xs"
                  variant="blue"
                  onClick={(e) => handlePayQuickAmountClick(e, 'max')}
                >
                  {t('Max')}
                </Button>
              </div>
            }
            footer={
              <div
                className="group flex cursor-pointer flex-row items-center gap-1"
                onClick={handleSwitchPayMethod}
              >
                <span className="font-sans text-slate-500 transition-colors duration-200 group-hover:text-slate-50">
                  {payMethod === 'usd'
                    ? isValidNumber(values.core.pay.amountInNative)
                      ? `${numbro(values.core.pay.amountInNative).format({
                          thousandSeparated: true,
                        })} ${selectedPayToken?.symbol}`
                      : `0.00 ${selectedPayToken?.symbol || ''}`
                    : isValidNumber(values.core.pay.amountInUSD)
                      ? `$ ${numbro(values.core.pay.amountInUSD).format({
                          thousandSeparated: true,
                        })}`
                      : `$ 0.00`}
                </span>
                <ArrowUpDown className="size-4 text-slate-500 transition-colors duration-200 group-hover:text-slate-50" />
              </div>
            }
            subFooter={
              <div className="flex flex-row items-center gap-1">
                <WalletIcon className="size-3" />
                <span className="font-sans text-slate-500">
                  {payMethod === 'usd' ? '$' : ''}
                  {numbro(
                    selectedPayToken?.withdrawable !== undefined &&
                      selectedPayToken?.displayWithdrawableAmount !== undefined
                      ? payMethod === 'usd'
                        ? selectedPayToken?.withdrawable
                        : selectedPayToken?.displayWithdrawableAmount
                      : payMethod === 'usd'
                        ? selectedPayToken?.amountUSD
                        : selectedPayToken?.displayAmount,
                  ).format({
                    trimMantissa: true,
                    mantissa:
                      payMethod === 'usd'
                        ? USD_DECIMALS
                        : (selectedPayToken?.decimals ?? 0),
                    roundingFunction: Math.floor,
                  })}
                  {payMethod === 'usd' ? '' : ` ${selectedPayToken?.symbol}`}
                </span>
              </div>
            }
            form={form}
            value={
              payMethod === 'usd'
                ? values.core.pay.amountInUSD
                : values.core.pay.amountInNative
            }
            onValueChange={(values, sourceInfo) => {
              if (sourceInfo.source === 'event') {
                handlePayInputChange(values.value);
              }
            }}
            name={
              payMethod === 'usd'
                ? 'core.pay.amountInUSD'
                : 'core.pay.amountInNative'
            }
            key={
              payMethod === 'usd'
                ? 'core.pay.amountInUSD'
                : 'core.pay.amountInNative'
            }
            placeholder="0.00"
            prefix={payMethod === 'usd' ? '$' : null}
            suffix={<TokenSelectTrigger side="pay" />}
            isAllowed={(values) => {
              if (values.floatValue === undefined) return true;
              if (
                selectedPayToken?.isHyperPerpsUSDC ||
                selectedPayToken?.isHyperSpotUSDC
              )
                return (BigNumber(values.value).decimalPlaces() || 0) <= 2;
              return (
                (BigNumber(values.value).decimalPlaces() || 0) <=
                (selectedPayToken?.decimals ?? 0)
              );
            }}
          />
          <div className="flex w-full items-center justify-center">
            <div
              className={cn(
                '-mt-[3px] flex items-center justify-between rounded-md p-1',
                'cursor-pointer bg-[#262B38] transition-colors duration-200 hover:bg-[#2A303C]',
                'absolute',
              )}
            >
              <ArrowUpDown
                className="size-5 text-slate-50"
                onClick={handleSwitchPayReceive}
              />
            </div>
          </div>
          <AmountInput
            className={cn(
              'border-transparent bg-black/50',
              'focus-within:border-brand-primary/70 gap-3 rounded-xl py-3 transition-colors duration-300',
              receiveInputHasError &&
                'border-red-500! transition-colors duration-300',
            )}
            inputClassName="text-xl font-sans placeholder:!font-sans placeholder:!text-xl"
            titleClassName="text-xs"
            subtitleClassName="text-xs"
            footerClassName="text-xs"
            subFooterClassName="text-xs"
            title={t('To')}
            footer={
              <div
                className="group flex cursor-pointer flex-row items-center gap-1"
                onClick={handleSwitchReceiveMethod}
              >
                <span className="font-sans text-slate-500 transition-colors duration-200 group-hover:text-slate-50">
                  {receiveMethod === 'usd'
                    ? isValidNumber(values.core.receive.amountInNative)
                      ? `${numbro(values.core.receive.amountInNative).format({
                          thousandSeparated: true,
                        })} ${selectedReceiveToken?.symbol}`
                      : `0.00 ${selectedReceiveToken?.symbol || ''}`
                    : isValidNumber(values.core.receive.amountInUSD)
                      ? `$ ${numbro(values.core.receive.amountInUSD).format({
                          thousandSeparated: true,
                        })}`
                      : `$ 0.00`}
                </span>
                <ArrowUpDown className="size-4 text-slate-500 transition-colors duration-200 group-hover:text-slate-50" />
              </div>
            }
            subFooter={
              <div className="flex flex-row items-center gap-1">
                <WalletIcon className="size-3" />
                <span className="font-sans text-slate-500">
                  {receiveMethod === 'usd' ? '$' : ''}
                  {numbro(
                    receiveMethod === 'usd'
                      ? selectedReceiveToken?.amountUSD
                      : selectedReceiveToken?.displayAmount,
                  ).format({
                    trimMantissa: true,
                    mantissa:
                      receiveMethod === 'usd'
                        ? USD_DECIMALS
                        : (selectedReceiveToken?.decimals ?? 0),
                    roundingFunction: Math.floor,
                  })}
                  {receiveMethod === 'usd'
                    ? ''
                    : ` ${selectedReceiveToken?.symbol}`}
                </span>
              </div>
            }
            form={form}
            value={
              receiveMethod === 'usd'
                ? values.core.receive.amountInUSD
                : values.core.receive.amountInNative
            }
            onValueChange={(values, sourceInfo) => {
              if (sourceInfo.source === 'event') {
                handleReceiveInputChange(values.value);
              }
            }}
            name={
              receiveMethod === 'usd'
                ? 'core.receive.amountInUSD'
                : 'core.receive.amountInNative'
            }
            key={
              receiveMethod === 'usd'
                ? 'core.receive.amountInUSD'
                : 'core.receive.amountInNative'
            }
            placeholder="0.00"
            prefix={receiveMethod === 'usd' ? '$' : null}
            suffix={<TokenSelectTrigger side="receive" />}
            isAllowed={(values) => {
              if (values.floatValue === undefined) return true;
              if (
                selectedReceiveToken?.isHyperPerpsUSDC ||
                selectedReceiveToken?.isHyperSpotUSDC
              )
                return (BigNumber(values.value).decimalPlaces() || 0) <= 2;
              return (
                (BigNumber(values.value).decimalPlaces() || 0) <=
                (selectedReceiveToken?.decimals ?? 0)
              );
            }}
          />
        </form>
      </Form>
      {/* <Fee
        payToken={selectedPayToken}
        receiveToken={selectedReceiveToken}
        swapButtonDisabled={disabled}
      /> */}
      <Button
        className="mt-3 w-full rounded-full"
        size="lg"
        onClick={handleSwap}
        disabled={disabled}
      >
        {buttonText}
      </Button>
    </div>
  );
};

export default SwapForm;
