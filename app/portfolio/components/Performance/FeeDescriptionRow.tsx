import React, { FC } from 'react';
import {
  createRowConfig,
  Row,
} from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import OpenInNewIcon from '@/public/open_in_new.svg';
import Link from 'next/link';
import Tooltip from '@/components/Tooltip';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import numbro from 'numbro';
import { Button } from '@/components/ui/button';

const FeeDescriptionRow: FC<{ type: 'perps' | 'spot' }> = ({ type }) => {
  const { perpsFee, spotFee } = useHyperliquidAccountInfo();
  const t = useTranslations();
  const rowConfig = useMemo(() => {
    const fee = type === 'perps' ? perpsFee : spotFee;
    return createRowConfig(
      {
        label: (
          <div className="flex flex-row items-center gap-1">
            <span>
              {t('Fee')} ({t('Taker')}/{t('Maker')})
            </span>
            <Link
              href="https://docs.superstack.xyz/getting-started/fees"
              target="_blank"
            >
              <OpenInNewIcon className="size-4" />
            </Link>
          </div>
        ),
        value: (
          <Tooltip
            trigger={
              <span className="flex flex-row items-center gap-1 underline decoration-slate-500 decoration-dashed underline-offset-4">
                {numbro((fee.taker + fee.hlTaker) / 1000).format({
                  mantissa: 4,
                })}
                %/
                {numbro((fee.maker + fee.hlMaker) / 1000).format({
                  mantissa: 4,
                })}
                %
              </span>
            }
            contentClassName="bg-white/4"
            side="bottom"
          >
            <div className="flex w-[280px] flex-col gap-4 py-2">
              <Row
                label={t('Staking Discount')}
                labelClassName="text-[13px]"
                valueClassName="text-xs"
                value={
                  numbro(fee.stakingDiscountInPercentage).format({
                    mantissa: 2,
                  }) + '%'
                }
              />
              <Row
                label={t('14D Volume')}
                labelClassName="text-[13px]"
                valueClassName="text-xs"
                value={`${numbro(fee.d14VolumeInUSD).format({
                  mantissa: 0,
                  thousandSeparated: true,
                  prefix: '$',
                })}`}
              />
              <Row
                label={t('Hyperliquid Fee')}
                labelClassName="text-[13px]"
                valueClassName="text-xs"
                value={
                  <span className="flex flex-row items-center gap-1">
                    {numbro(fee.hlTaker / 1000).format({
                      mantissa: 4,
                    })}
                    %/
                    {numbro(fee.hlMaker / 1000).format({
                      mantissa: 4,
                    })}
                    %
                  </span>
                }
              />
              <Row
                label={t('Superstack Fee')}
                labelClassName="text-[13px]"
                valueClassName="text-xs"
                value={
                  <span className="flex flex-row items-center gap-1">
                    {numbro(fee.taker / 1000).format({
                      mantissa: 4,
                    })}
                    %/
                    {numbro(fee.maker / 1000).format({
                      mantissa: 4,
                    })}
                    %
                  </span>
                }
              />
              <Button variant="text" className="mr-auto leading-4">
                <Link
                  href="https://docs.superstack.xyz/getting-started/fees"
                  target="_blank"
                  className="flex flex-row items-center gap-1 text-[13px]"
                >
                  <span>{t('Learn More')}</span>
                  <OpenInNewIcon className="size-4" />
                </Link>
              </Button>
            </div>
          </Tooltip>
        ),
      },
      fee.isLoading,
    );
  }, [perpsFee, spotFee, t, type]);

  return <Row {...rowConfig} />;
};

export default FeeDescriptionRow;
