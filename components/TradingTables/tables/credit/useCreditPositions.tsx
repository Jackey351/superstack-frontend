import BorrowActionsModal from '@/app/credit/components/BorrowActions';
import { BorrowActionsType } from '@/app/credit/components/BorrowActions/context/types';
import { useQueryCrossMarginOpenPositions } from '@/app/credit/hooks/useQueryCrossMarginOpenPositions';
import { Button } from '@/components/ui/button';
import { getLTVStatus, LTVStatus } from '@/lib/ltvStatus';
import { cn } from '@/lib/utils';
import { BaseToken, TokenChain } from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { useMemo } from 'react';
import {
  CollateralAsset,
  UserOpenPositionsResponse,
} from 'superstack-wallet-sdk';
import { DateTimeCell } from '../../cells/DateTime';
import { useIsMobile } from '@/hooks/use-mobile';

type TableRow = UserOpenPositionsResponse['positions'][number];

export const LTVStatusBadge = ({
  currentLtv,
  marginLtv,
  liquidationLtv,
}: {
  currentLtv: number;
  marginLtv: number;
  liquidationLtv: number;
}) => {
  const t = useTranslations();
  const status = getLTVStatus(currentLtv, marginLtv, liquidationLtv);
  const statusText = useMemo(() => {
    switch (status) {
      case LTVStatus.Safe:
        return t('Safe');
      case LTVStatus.Warning:
        return t('Warning');
      case LTVStatus.AtRisk:
        return t('At Risk');
    }
  }, [status, t]);

  return (
    <span
      className={cn(
        'flex h-4 items-center justify-center rounded-md px-1.5 text-xs leading-[10px] md:h-5',
        {
          'border border-green-500/4 bg-green-500/10 text-green-500':
            status === LTVStatus.Safe,
          'border border-yellow-500/4 bg-yellow-500/10 text-yellow-500':
            status === LTVStatus.Warning,
          'border border-red-500/4 bg-red-500/10 text-red-500':
            status === LTVStatus.AtRisk,
        },
      )}
    >
      {statusText}
    </span>
  );
};

export function useCreditPositions() {
  const t = useTranslations();
  const { data: positionsResponse, isLoading: isLoading } =
    useQueryCrossMarginOpenPositions();
  const positions = useMemo(
    () => positionsResponse?.positions ?? [],
    [positionsResponse],
  );
  const isMobile = useIsMobile();
  console.log('isMobile', isMobile);
  const columns = useMemo(() => {
    return [
      {
        header: null,
        cell: (row: TableRow) => {
          return (
            <div
              className={cn(
                'grid grid-cols-3 gap-2 md:grid-cols-5 md:gap-4 md:py-4',
              )}
            >
              {/* Row 1, Col 1: Total Debt */}
              <div className="flex flex-col gap-0.5">
                <span className="font-sans text-sm text-slate-400">
                  {t('Total Debt')}
                </span>
                <span className="font-sans text-sm md:text-base">
                  {numbro(row.borrowed_amount).format({
                    thousandSeparated: true,
                  })}
                  <span className="text-xs text-slate-500 md:text-base">
                    {row.borrowed_asset === 'HypercorePerpsUSDC'
                      ? ' USDC'
                      : row.borrowed_asset}
                  </span>
                </span>
              </div>

              {/* Row 1, Col 2: LTV */}
              <div className="flex flex-col gap-0.5">
                <span className="font-sans text-xs text-slate-400">
                  {t('LTV')}
                </span>
                <span className="flex flex-wrap items-center gap-2 font-sans text-sm md:text-base">
                  <span>
                    {numbro(row.current_ltv).format({
                      mantissa: 2,
                      trimMantissa: true,
                      thousandSeparated: true,
                      output: 'percent',
                    })}
                  </span>
                  <LTVStatusBadge
                    currentLtv={row.current_ltv}
                    marginLtv={row.margin_call_ltv}
                    liquidationLtv={row.liquidation_ltv}
                  />
                </span>
              </div>

              {/* Row 1, Col 3: Liquidation LTV */}
              <div className="flex flex-col gap-0.5">
                <span className="font-sans text-xs text-slate-400">
                  {t('Liquidation LTV')}
                </span>
                <span className="font-sans text-sm md:text-base">
                  {numbro(row.liquidation_ltv).format({
                    mantissa: 2,
                    trimMantissa: true,
                    thousandSeparated: true,
                    output: 'percent',
                  })}
                </span>
              </div>

              {/* Row 1, Col 4: Liquidation Price */}
              <div className="col-span-2 flex flex-col gap-0.5 md:col-span-1">
                <span className="font-sans text-xs text-slate-400">
                  {t('Liquidation Price')}
                </span>
                <span className="font-sans text-sm md:text-base">
                  {numbro(
                    row.collateral_assets[CollateralAsset.HypercoreSpotBTC]
                      .liquidation_price,
                  ).format({
                    mantissa: 4,
                    thousandSeparated: true,
                  })}
                </span>
              </div>

              {/* Row 1, Col 5: Repay Button */}
              <div className="flex items-center gap-2">
                <BorrowActionsModal
                  type={BorrowActionsType.Repay}
                  collateralToken={{
                    chain: TokenChain.HyperCore,
                    pairName: `UBTC_USDC`,
                  }}
                  borrowToken={BaseToken.HyperliquidUSDC}
                  trigger={
                    <Button
                      variant="secondary"
                      className="h-7 rounded-md px-3 font-sans text-xs md:h-9 md:text-sm"
                    >
                      {t('Repay')}
                    </Button>
                  }
                />
              </div>

              {/* Row 2, Col 1: Margin Amount */}
              <div className="flex flex-col gap-0.5">
                <span className="font-sans text-xs text-slate-400">
                  {t('Margin Amount')}
                </span>
                <div>
                  <span className="font-sans text-sm md:text-base">
                    {numbro(
                      row.collateral_assets[CollateralAsset.HypercoreSpotBTC]
                        .amount,
                    ).format({
                      thousandSeparated: true,
                    })}
                  </span>
                  <span className="font-sans text-sm text-slate-500 md:text-base">
                    {' '}
                    BTC
                  </span>
                </div>
              </div>

              {/* Row 2, Col 2: Margin Call LTV */}
              <div className="flex flex-col gap-0.5">
                <span className="font-sans text-xs text-slate-400">
                  {t('Margin Call LTV')}
                </span>
                <span className="font-sans text-sm md:text-base">
                  {numbro(row.margin_call_ltv).format({
                    mantissa: 2,
                    trimMantissa: true,
                    thousandSeparated: true,
                    output: 'percent',
                  })}
                </span>
              </div>

              {/* Row 2, Col 3: Accrued Interest */}
              <div className="flex flex-col gap-0.5">
                <span className="font-sans text-xs text-slate-400">
                  {t('Accrued Interest')}
                </span>
                <span className="font-sans text-sm md:text-base">
                  {numbro(row.interest_cost).format({
                    output: 'currency',
                    currencySymbol: '$',
                    currencyPosition: 'prefix',
                    thousandSeparated: true,
                  })}
                </span>
              </div>

              {/* Row 2, Col 4: Opened at */}
              <div className="col-span-2 flex flex-col gap-0.5 md:col-span-1">
                <span className="font-sans text-xs text-slate-400">
                  {t('Opened at')}
                </span>
                <span className="font-sans">
                  <DateTimeCell
                    className="text-sm text-slate-50 md:text-base"
                    unixTimestamp={row.created_at / 1000}
                  />
                </span>
              </div>

              {/* Row 2, Col 5: Add Margin Button */}
              <div className="flex items-center gap-2">
                <BorrowActionsModal
                  type={BorrowActionsType.Adjust}
                  collateralToken={{
                    chain: TokenChain.HyperCore,
                    pairName: `UBTC_USDC`,
                  }}
                  borrowToken={BaseToken.HyperliquidUSDC}
                  trigger={
                    <Button
                      variant="secondary"
                      className="h-7 rounded-md px-3 font-sans text-xs md:h-9 md:text-sm"
                    >
                      {t('Add Margin')}
                    </Button>
                  }
                />
              </div>
            </div>
          );
        },
      },
    ];
  }, [t]);

  return {
    columns,
    data: positions,
    loading: isLoading,
  };
}
