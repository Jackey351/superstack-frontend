import { GetAssetsByIdsResponse } from '@/api/crossMargin';
import { useQueryAssetsByIds } from '@/app/margin/hooks/useQueryAssetsByIds';
import PerpsIcon from '@/components/PerpsIcon';
import Tooltip from '@/components/Tooltip';
import { useActiveWallet } from '@/context/wallet';
import { cn, getCollateralDisplaySymbol } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import DisplayNumber from '@/components/DisplayNumber';

const SYMBOL_TO_PAIR_NAME: Record<string, string> = {
  UBTC: 'UBTC_USDC',
  UETH: 'UETH_USDC',
  USOL: 'USOL_USDC',
  HYPE: 'HYPE_USDC',
};

type CollateralRow =
  GetAssetsByIdsResponse['assets'][number]['collaterals'][number];

export const useCrossMarginCollateral = () => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const {
    data: assetsData,
    isLoading,
    refetch,
  } = useQueryAssetsByIds({
    accountId: wallet?.ethereumAddress,
  });

  const collaterals = useMemo(
    () =>
      assetsData?.assets?.[0]?.collaterals.sort((a, b) => b.value - a.value) ??
      [],
    [assetsData],
  );

  const columns = useMemo(
    () => [
      {
        header: t('Coin'),
        headerClassName: 'w-1/4',
        cell: (row: CollateralRow) => {
          const pairName = SYMBOL_TO_PAIR_NAME[row.symbol];
          const displayName = getCollateralDisplaySymbol(row.symbol);
          const content = (
            <div className="inline-flex items-center gap-2">
              <PerpsIcon className="size-5 rounded-full" coin={displayName} />
              <span className="font-sans text-sm">{displayName}</span>
            </div>
          );
          if (pairName) {
            return (
              <Link
                href={`/hypercore/${pairName}`}
                className="inline-flex"
                onClick={(e) => e.stopPropagation()}
              >
                {content}
              </Link>
            );
          }
          return content;
        },
      },
      {
        header: t('Balance'),
        headerClassName: 'w-1/4',
        cell: (row: CollateralRow) => (
          <BasicNumberCell
            amount={Number(row.balance)}
            decimalsCount="all"
            align="left"
          />
        ),
      },
      {
        header: t('Value'),
        headerClassName: 'w-1/4',
        cell: (row: CollateralRow) => (
          <BasicNumberCell
            amount={Number(row.value)}
            prefix="$"
            decimalsCount={2}
            align="left"
          />
        ),
      },
      {
        header: (
          <div>
            <Tooltip
              trigger={
                <span className="underline decoration-slate-500/70 decoration-dashed underline-offset-5">
                  {t('Available to Withdraw/Trade')}
                </span>
              }
            >
              {t(
                'Amount available to trade for non-eligible margin assets or withdraw externally',
              )}
            </Tooltip>
          </div>
        ),
        headerClassName: 'w-1/4',
        cell: (row: CollateralRow) => (
          <DisplayNumber
            amount={row.available_to_withdraw ?? 0}
            className={cn(
              'flex w-full items-center gap-1 text-right text-xs',
              'justify-start',
              !row.available_to_withdraw && 'text-slate-500',
            )}
          />
        ),
      },
    ],
    [t],
  );

  useEffect(() => {
    const listener = () => {
      setTimeout(() => {
        refetch();
      }, 1000);
    };
    window.addEventListener('corss-margin-refresh', listener);
    return () => {
      window.removeEventListener('corss-margin-refresh', listener);
    };
  }, [refetch]);

  return {
    columns,
    data: collaterals,
    loading: isLoading,
  };
};
