import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import React from 'react';
import numbro from 'numbro';
import BigNumber from 'bignumber.js';
import { useVault } from '@/hooks/use-vault';
import { useCoinPrice } from '@/hooks/use-coin-price';

const AccountSummary = () => {
  const t = useTranslations();
  const { hypeToUsdc, hypeWeiDecimals } = useCoinPrice();
  const {
    stake: { validatorsList, delegatorRewards, delegatorSummary },
  } = useVault();

  const totalStaked = BigNumber(
    validatorsList.data.reduce(
      (acc, validator) => acc + Number(validator.stake) / 10 ** hypeWeiDecimals,
      0,
    ),
  )
    .times(hypeToUsdc)
    .toNumber();
  const totalReward = BigNumber(
    delegatorRewards.reduce(
      (acc, reward) => acc + Number(reward.totalAmount),
      0,
    ),
  )
    .times(hypeToUsdc)
    .toNumber();
  const myPosition =
    Number(delegatorSummary.data.delegated) * Number(hypeToUsdc);
  const pendingTransferToSpot =
    Number(delegatorSummary.data.totalPendingWithdrawal) * Number(hypeToUsdc);

  return (
    <div className="mt-4 mb-8 flex flex-col flex-wrap gap-4 md:flex-row">
      {[
        {
          title: t('Total Staked'),
          value: numbro(totalStaked).format({
            thousandSeparated: true,
            mantissa: 2,
            trimMantissa: true,
            optionalMantissa: true,
          }),
          className: 'text-slate-50',
        },
        {
          title: t('My Position'),
          value: numbro(myPosition).format({
            thousandSeparated: true,
            mantissa: 8,
            trimMantissa: true,
            optionalMantissa: true,
          }),
          className: myPosition > 0 ? 'text-slate-50' : 'text-slate-500',
        },
        {
          title: t('Total Reward'),
          value: numbro(totalReward).format({
            thousandSeparated: true,
            mantissa: 8,
            trimMantissa: true,
            optionalMantissa: true,
          }),
          className:
            totalReward > 0
              ? 'text-green-500'
              : totalReward === 0
                ? 'text-slate-500'
                : 'text-red-500',
        },
        {
          title: t('Staking Account Balance'),
          value: numbro(
            Number(delegatorSummary.data.undelegated) * Number(hypeToUsdc),
          ).format({
            thousandSeparated: true,
            mantissa: 8,
            trimMantissa: true,
            optionalMantissa: true,
          }),
          className:
            Number(delegatorSummary.data.undelegated) > 0
              ? 'text-slate-50'
              : 'text-slate-500',
        },
        {
          title: t('Pending Transfer to Spot'),
          value: numbro(pendingTransferToSpot).format({
            thousandSeparated: true,
            mantissa: 8,
            trimMantissa: true,
            optionalMantissa: true,
          }),
          className:
            pendingTransferToSpot > 0 ? 'text-slate-50' : 'text-slate-500',
        },
      ].map((item) => (
        <div
          key={item.title}
          className={cn(
            'flex flex-1 flex-col gap-1 px-4 py-3',
            'border-white-100 bg-card-gradient rounded-lg border',
          )}
        >
          <span className="text-sm text-slate-500">{item.title}</span>
          <span className={cn('text-xl', item.className)}>${item.value}</span>
        </div>
      ))}
    </div>
  );
};

export default AccountSummary;
