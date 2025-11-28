import DisplayNumber from '@/components/DisplayNumber';
import {
  createRowConfig,
  Row,
} from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from 'next-intl';
import { VaultOverviewData } from './useVaultOverviewData';

interface OverviewContentProps {
  data?: VaultOverviewData;
  isLoading: boolean;
}

export const OverviewContent = ({ data, isLoading }: OverviewContentProps) => {
  const isMobile = useIsMobile();
  const t = useTranslations();

  return (
    <>
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('APR'),
            labelClassName: 'flex-1',
            value:
              data?.apr !== undefined ? (
                <DisplayNumber
                  amount={data.apr ? Number(data.apr) * 100 : 0}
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
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('PnL'),
            labelClassName: 'flex-1',
            value:
              data?.pnl !== undefined ? (
                <DisplayNumber
                  amount={Number(data.pnl)}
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
      <Row
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Max Drawdown'),
            labelClassName: 'flex-1',
            value:
              data?.maxDrawdown !== undefined ? (
                <DisplayNumber
                  amount={data.maxDrawdown ? Number(data.maxDrawdown) * 100 : 0}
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
              data?.leaderCommission !== undefined ? (
                <DisplayNumber
                  amount={
                    data.leaderCommission
                      ? Number(data.leaderCommission) * 100
                      : 0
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
    </>
  );
};
