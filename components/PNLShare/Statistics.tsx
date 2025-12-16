import { FC } from 'react';
import numbro from 'numbro';
import { usePNLShareContext } from './context';
import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';

const Statistics: FC = () => {
  const { data } = usePNLShareContext();
  const t = useTranslations();

  let statistics: Array<{ label: string; value: string }> = [];
  switch (data.type) {
    case 'spot':
    case 'perp': {
      statistics = [
        {
          label: t('Entry Price'),
          value: `$${numbro(
            formatPerpsPrice(
              BigNumber(data.entryPriceInUSD),
              data.sizeDecimals,
              true,
            ),
          ).format({
            thousandSeparated: true,
          })}`,
        },
        {
          label: data.isClosed ? t('Close Price') : t('Mark Price'),
          value: `$${numbro(
            formatPerpsPrice(
              BigNumber(data.markPriceInUSD),
              data.sizeDecimals,
              true,
            ),
          ).format({
            thousandSeparated: true,
          })}`,
        },
      ];
      break;
    }
    case 'spotAccount':
    case 'perpsAccount': {
      statistics = [
        {
          label: t('Invested'),
          value: `$${numbro(data.investedInUSD).format({
            mantissa: 2,
            thousandSeparated: true,
          })}`,
        },
        {
          label: t('Volume'),
          value: `$${numbro(data.volumeInUSD).format({
            mantissa: 2,
            thousandSeparated: true,
          })}`,
        },
      ];
      break;
    }
  }

  return (
    <div className="flex w-full gap-6">
      {statistics.map((i) => (
        <div className="flex flex-col gap-1" key={i.label}>
          <span className="text-[10px] whitespace-nowrap text-slate-500 md:text-sm">
            {i.label}
          </span>
          <span className="text-xs md:text-lg">{i.value}</span>
        </div>
      ))}
    </div>
  );
};

export default Statistics;
