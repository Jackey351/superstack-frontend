import DisplayNumber from '@/components/DisplayNumber';
import {
  createRowConfig,
  Row,
} from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useIsMobile } from '@/hooks/use-mobile';
import { useLighter } from '@/services/lighter';
import {
  selectPublicPoolInfo,
  selectTotalUnrealizedPnl,
} from '@/services/lighter/selector';
import { AccountInfo, PoolInfo } from '@/services/lighter/types';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

interface OverviewContentProps {
  data?: AccountInfo;
  isLoading: boolean;
}

const getMaxDrawdown = (poolInfo: PoolInfo) => {
  const Eie = (e: number[], t = !1) => {
    let n = 0,
      r = e[0] || 0;
    for (const i of e) {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      i > r ? (r = i) : (n = Math.max(n, t ? (r - i) / r : r - i));
    }
    return n;
  };

  const n = new Array((poolInfo?.daily_returns?.length || 0) + 1).fill(0);
  n[0] = 1;
  for (let i = 0; i < (poolInfo?.daily_returns?.length ?? 0); i++)
    n[i + 1] =
      (1 + (poolInfo?.daily_returns?.[i]?.daily_return || 0)) * (n[i] ?? 0);
  const r = Eie(n, !0);
  return r;
};

export const OverviewContent = ({ data, isLoading }: OverviewContentProps) => {
  const isMobile = useIsMobile();
  const t = useTranslations();
  const totalUnrealizedPnl = useLighter((state) =>
    selectTotalUnrealizedPnl(state, {
      accountIndex: data?.account_index,
    }),
  );
  const poolInfo = useLighter((state) =>
    selectPublicPoolInfo(state, {
      accountIndex: data?.account_index,
    }),
  );
  // const state = useLighter.getState();
  console.log('poolInfo', poolInfo);

  const maxDrawdown = useMemo(() => {
    return getMaxDrawdown(poolInfo);
  }, [poolInfo]);
  console.log('maxDrawdown', maxDrawdown);

  return (
    <>
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('APR'),
            labelClassName: 'flex-1',
            value:
              data?.pool_info?.annual_percentage_yield !== undefined ? (
                <DisplayNumber
                  amount={
                    data.pool_info.annual_percentage_yield
                      ? Number(data.pool_info.annual_percentage_yield)
                      : 0
                  }
                  suffix="%"
                  colored
                  showSign
                />
              ) : (
                <div className="text-slate-500">-</div>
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
              data?.total_asset_value !== undefined ? (
                <DisplayNumber
                  amount={
                    data.total_asset_value ? Number(data.total_asset_value) : 0
                  }
                  noAbbreviationBelow={10000000000000000000}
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

      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('PnL'),
            labelClassName: 'flex-1',
            value:
              totalUnrealizedPnl != null ? (
                <DisplayNumber
                  amount={totalUnrealizedPnl}
                  output="currency"
                  prefix="$"
                  colored
                  showSign
                  noAbbreviationBelow={10000000000000000000}
                />
              ) : (
                <div className="text-slate-500">-</div>
              ),
          },
          isLoading,
        )}
      />
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Max Drawdown'),
            labelClassName: 'flex-1',
            value:
              maxDrawdown != null ? (
                <DisplayNumber
                  amount={maxDrawdown ? Number(maxDrawdown) * 100 : 0}
                  suffix="%"
                  decimalsCount={2}
                />
              ) : (
                <div className="text-slate-500">-</div>
              ),
          },
          isLoading,
        )}
      />
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Profit Share'),
            labelClassName: 'flex-1',
            value:
              poolInfo?.operator_fee != null ? (
                <DisplayNumber
                  amount={
                    poolInfo.operator_fee ? Number(poolInfo.operator_fee) : 0
                  }
                  suffix="%"
                  decimalsCount={2}
                />
              ) : (
                <div className="text-slate-500">-</div>
              ),
          },
          isLoading,
        )}
      />
      {/* 
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Volume'),
            labelClassName: 'flex-1',
            value:
              data?.vlm !== undefined ? (
                <DisplayNumber
                  amount={data.vlm}
                  output="currency"
                  prefix="$"
                  noAbbreviationBelow={10000000000000000000}
                />
              ) : (
                <div className="text-slate-500">-</div>
              ),
          },
          isLoading,
        )}
      />
      
       */}
    </>
  );
};
