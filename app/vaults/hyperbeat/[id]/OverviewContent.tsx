import DisplayNumber from '@/components/DisplayNumber';
import Tooltip from '@/components/Tooltip';
import {
  createRowConfig,
  Row,
} from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useQueryHyperbeatVault } from '@/context/vault/hyperbeat/hooks/useQueryHyperbeatVault';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';

interface OverviewContentProps {
  data?: ReturnType<typeof useQueryHyperbeatVault>['data'];
  isLoading: boolean;
  isDnToken: boolean;
}

export const OverviewContent = ({
  data,
  isLoading,
  isDnToken,
}: OverviewContentProps) => {
  const isMobile = useIsMobile();
  const t = useTranslations();

  const getApyDisplay = (apy: string | number | undefined) => {
    return apy !== undefined ? (
      <DisplayNumber amount={apy ? Number(apy) : 0} suffix="%" />
    ) : (
      <div className="text-slate-500">-</div>
    );
  };

  return (
    <>
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('NET APY'),
            labelClassName: 'flex-1',
            value: (
              <Tooltip
                trigger={
                  <div className="cursor-pointer underline decoration-slate-500 decoration-dashed decoration-1 underline-offset-4">
                    {data?.apyInPercentage !== undefined ? (
                      <div className="flex items-center gap-1">
                        <DisplayNumber
                          amount={
                            data.apyInPercentage
                              ? Number(data.apyInPercentage)
                              : 0
                          }
                          suffix="%"
                        />
                      </div>
                    ) : (
                      <div className="text-slate-500">-</div>
                    )}
                  </div>
                }
              >
                <div className="max-w-[250px] text-pretty">
                  {!data?.dnVaultApyInfos && (
                    <div className="flex flex-col gap-2 text-xs">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-slate-500">
                          30D trailing APY:
                        </span>
                        <span>
                          {getApyDisplay(
                            data?.apy?.apy_30d ?? data?.currentAPY?.apy_30d,
                          )}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-slate-500">7D trailing APY:</span>
                        <span>
                          {getApyDisplay(
                            data?.apy?.apy_7d ?? data?.currentAPY?.apy_7d,
                          )}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-slate-500">1D trailing APY:</span>
                        <span>
                          {getApyDisplay(
                            data?.apy?.apy_1d ?? data?.currentAPY?.apy_1d,
                          )}
                        </span>
                      </div>
                      <div className="text-slate-500">
                        (Excludes points incentives)
                      </div>
                    </div>
                  )}
                  {data?.dnVaultApyInfos && (
                    <div className="flex flex-col gap-2 text-xs">
                      {[
                        {
                          label: t('APY'),
                          value: getApyDisplay(data?.apyInPercentage),
                        },
                        {
                          label: `30D ${t('trailing APY')}`,
                          value: getApyDisplay(data?.dnVaultApyInfos?.apy_30d),
                        },
                        {
                          label: `7D ${t('trailing APY')}`,
                          value: getApyDisplay(data?.dnVaultApyInfos?.apy_7d),
                        },
                        {
                          label: `1D ${t('trailing APY')}`,
                          value: getApyDisplay(data?.dnVaultApyInfos?.apy_1d),
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between gap-1"
                        >
                          <span className="text-slate-500">{item.label}:</span>
                          <span>{item.value}</span>
                        </div>
                      ))}
                      <div className="flex flex-col gap-1 text-slate-500">
                        <div>
                          This APY is earned from the funding payments received
                          on the <b>short perp position</b> in a delta-neutral
                          vault.
                        </div>
                        <div>
                          Because only half the capital is exposed to funding,
                          the yield is proportionally lower than the full
                          funding rate.
                        </div>
                        <div>
                          The displayed figure is{' '}
                          <b>annualized and net of performance fees.</b>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Tooltip>
            ),
          },
          isLoading,
        )}
      />
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('TVL'),
            labelClassName: 'flex-1',
            value:
              data?.tvl !== undefined ? (
                <DisplayNumber
                  noAbbreviationBelow={10000000000000000000}
                  amount={data.tvl}
                  output="currency"
                  prefix="$"
                  decimalsCount={0}
                />
              ) : (
                <div className="text-slate-500">-</div>
              ),
          },
          isLoading,
        )}
      />
      {isDnToken && (
        <Row
          labelWidth={isMobile ? 'auto' : undefined}
          {...createRowConfig(
            {
              label: t('Vault Capacity'),
              labelClassName: 'flex-1',
              value:
                data?.totalSupply &&
                (data?.vaultConfig as { maxCapacity?: number })?.maxCapacity ? (
                  <div className="flex items-center gap-1">
                    <DisplayNumber
                      amount={data?.totalSupply}
                      output="currency"
                      decimalsCount={0}
                    />{' '}
                    /{' '}
                    <DisplayNumber
                      amount={
                        (data?.vaultConfig as { maxCapacity: number })
                          .maxCapacity
                      }
                      output="currency"
                      decimalsCount={0}
                    />
                    USDT0
                    <div className="text-slate-500">
                      (
                      <DisplayNumber
                        amount={
                          (Number(data.totalSupply) * 100) /
                          Number(
                            (data?.vaultConfig as { maxCapacity: number })
                              .maxCapacity,
                          )
                        }
                        suffix="%"
                      />
                      )
                    </div>
                  </div>
                ) : (
                  <div className="text-slate-500">-</div>
                ),
            },
            isLoading,
          )}
        />
      )}
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Rewards'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex gap-1">
                {data?.vaultConfig?.rewards?.map((reward) => (
                  <Tooltip
                    key={reward.name}
                    trigger={
                      <Link href={reward.link} target="_blank">
                        <Image
                          src={`https://app.hyperbeat.org/${reward.image}`}
                          alt={reward.name}
                          width={20}
                          height={20}
                        />
                      </Link>
                    }
                  >
                    <div className="flex flex-col gap-1">
                      <div
                        className={cn(
                          'w-auto max-w-[300px] text-left text-xs text-pretty',
                        )}
                      >
                        {reward.tooltipInfo}
                      </div>
                    </div>
                  </Tooltip>
                ))}
              </div>
            ),
          },
          isLoading,
        )}
      />
    </>
  );
};
