import React, { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import USDCIcon from '@/components/USDCIcon';
import { useBorrowActionsContext } from '../context';
import numbro from 'numbro';
import CollateralsIcon from '@/public/collaterals.svg';
import { Info } from 'lucide-react';

const RepayBalance = () => {
  const t = useTranslations();
  const { collateralsTokens } = useBorrowActionsContext();

  const rows = useMemo(() => {
    return [
      // {
      //   label: 'USDC (Perps)',
      //   icon: <USDCIcon className="size-4 flex-shrink-0 flex-grow-0 basis-4" />,
      //   value: numbro(
      //     collateralsTokens.find((token) => token.isHyperPerpsUSDC)
      //       ?.amountUSD ?? '0',
      //   ).format({
      //     thousandSeparated: true,
      //     output: 'currency',
      //   }),
      // },
      {
        label: 'USDC (Spot)',
        icon: <USDCIcon className="size-4 flex-shrink-0 flex-grow-0 basis-4" />,
        value: numbro(
          collateralsTokens.find((token) => token.isHyperSpotUSDC)?.amountUSD ??
            '0',
        ).format({
          thousandSeparated: true,
          output: 'currency',
        }),
      },
      {
        label: t('Other collaterals'),
        icon: (
          <CollateralsIcon className="size-4 flex-shrink-0 flex-grow-0 basis-4" />
        ),
        value: numbro(
          collateralsTokens
            .filter(
              (token) => !token.isHyperPerpsUSDC && !token.isHyperSpotUSDC,
            )
            .reduce((acc, token) => acc + Number(token.amountUSD), 0),
        ).format({
          thousandSeparated: true,
          output: 'currency',
        }),
      },
    ];
  }, [collateralsTokens, t]);

  return (
    <div className="flex flex-col gap-2">
      <div className="text-xs text-slate-500">{t('Balance')}</div>
      <div className="flex flex-col gap-2">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between text-xs">
            <div className="flex items-center gap-2">
              {row.icon}
              <div className="text-sm">{row.label}</div>
            </div>
            <div className="text-sm">{row.value}</div>
          </div>
        ))}
      </div>
      <div className="flex items-baseline gap-1 pt-1">
        <Info className="size-2.5 flex-shrink-0 flex-grow-0 translate-y-0.5 text-slate-500" />
        <span className="text-xs text-slate-500">{t('repay_order')}</span>
      </div>
    </div>
  );
};

export default RepayBalance;
