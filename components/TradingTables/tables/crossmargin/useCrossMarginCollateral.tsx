import { GetAssetsByIdsResponse } from '@/api/crossMargin';
import { useQueryAssetsByIds } from '@/app/margin/hooks/useQueryAssetsByIds';
import { useQueryCrossMarginGeneralInfo } from '@/app/margin/hooks/useQueryCrossMarginGeneralInfo';
import DisplayNumber from '@/components/DisplayNumber';
import PerpsIcon from '@/components/PerpsIcon';
import Tooltip from '@/components/Tooltip';
import { useActiveWallet } from '@/context/wallet';
import {
  cn,
  getCollateralDisplaySymbol,
  getCollateralSymbol,
} from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';

const SYMBOL_TO_PAIR_NAME: Record<string, string> = {
  UBTC: 'UBTC_USDC',
  UETH: 'UETH_USDC',
  USOL: 'USOL_USDC',
  HYPE: 'HYPE_USDC',
  USDE: 'USDE_USDC',
  USDH: 'USDH_USDC',
  USDT0: 'USDT0_USDC',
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
  const { data: generalInfo, isLoading: isLoadingGeneralInfo } =
    useQueryCrossMarginGeneralInfo();

  const collaterals = useMemo(() => {
    if (isLoading || isLoadingGeneralInfo || !assetsData) return [];

    const supportedCollaterals = generalInfo?.supported_collaterals ?? [];
    const existingCollaterals = assetsData?.assets?.[0]?.collaterals ?? [];
    console.log('assetsData: ', assetsData);
    console.log('existingCollaterals: ', existingCollaterals);

    const collateralMap = new Map(
      existingCollaterals.map((c) => [c.symbol, c]),
    );

    const allCollaterals = supportedCollaterals.map((displaySymbol) => {
      const symbol = getCollateralSymbol(displaySymbol);
      const existing =
        collateralMap.get(displaySymbol) ?? collateralMap.get(symbol);
      if (existing) {
        return existing;
      }
      return {
        symbol,
        balance: 0,
        price: 0,
        value: 0,
        available_to_withdraw: 0,
      };
    });

    return allCollaterals.sort((a, b) => b.value - a.value);
  }, [
    assetsData,
    generalInfo?.supported_collaterals,
    isLoading,
    isLoadingGeneralInfo,
  ]);

  const columns = useMemo(
    () => [
      {
        header: t('Coin'),
        headerClassName: 'w-1/4',
        cell: (row: CollateralRow) => {
          const pairName = SYMBOL_TO_PAIR_NAME[row.symbol];
          const displaySymbol = getCollateralDisplaySymbol(row.symbol);

          const content = (
            <div className="inline-flex items-center gap-2">
              <PerpsIcon className="size-5 rounded-full" coin={displaySymbol} />
              <span className="font-sans text-sm">
                {displaySymbol === 'USDC' ? 'USDC (Spot)' : displaySymbol}
              </span>
            </div>
          );
          if (pairName) {
            return (
              <Link
                href={`/hypercore/${pairName}`}
                className="inline-flex w-full cursor-pointer"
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
    loading: isLoading || isLoadingGeneralInfo || !assetsData,
  };
};
