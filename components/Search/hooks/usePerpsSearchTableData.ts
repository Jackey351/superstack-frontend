import { IS_PROD_UAT_ENV } from '@/constants';
import { useQueryPerpTableData } from '@/context/hyperliquid/useQueryPerpsData';
import { uniqueAssetDataAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { lighterService } from '@/services/lighter';
import { useQuery } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { PerpCategories, PerpDetail } from '@/api/perps';
import { Asset, AssetType } from '@/types/asset';

export type PerpsSearchTableData = {
  perpId: string;
  chain?: string;
  displaySymbol: string;
  fullName: string;
  maxLeverage: number;
  openInterestUsd: number;
  markPx: number;
  midPx: number;
  dayNtlVlm: number;
  funding: number;
  change24h?: number;
  address?: string;
};

export const usePerpsSearchTableData = ({
  refetchInterval,
  refetchOnMount,
  asset = AssetType.Crypto,
}: {
  refetchInterval?: number;
  refetchOnMount?: boolean;
  asset?: Asset;
} = {}) => {
  const { data: perpList, isLoading: perpListLoading } = useQueryPerpTableData({
    refetchOnMount,
    refetchInterval,
  });
  const { data: lighterData } = useQuery({
    queryKey: ['lighter-perps-search'],
    enabled: !IS_PROD_UAT_ENV,
    queryFn: async () => {
      const data = await lighterService.getOrderBookDetails();
      return data.map((item) => {
        return {
          perpId: item.symbol,
          chain: 'lighter',
          displaySymbol: item.symbol,
          fullName: item.symbol,
          maxLeverage: 0,
          openInterestUsd: 0,
          markPx: item.daily_price_high,
          midPx: item.daily_price_high,
          dayNtlVlm: item.daily_quote_token_volume,
          funding: 0,
          change24h: item.daily_price_change,
        };
      });
    },
  });

  const perpsData = useAtomValue(uniqueAssetDataAtom);

  const fullData = useMemo<PerpsSearchTableData[]>(() => {
    if (!perpList) return [];

    let filteredPerpDetail: PerpDetail[] = Object.values(
      perpList,
    ) as PerpDetail[];

    // Filter based on asset type
    if (asset === AssetType.Stocks) {
      filteredPerpDetail = filteredPerpDetail.filter(
        (item) => item.categorys[PerpCategories.STOCKS] ?? false,
      );
    } else if (asset === AssetType.Commodities) {
      filteredPerpDetail = filteredPerpDetail.filter(
        (item) => item.categorys[PerpCategories.COMMODITIES] ?? false,
      );
    } else if (asset === AssetType.Forex) {
      filteredPerpDetail = filteredPerpDetail.filter(
        (item) => item.categorys[PerpCategories.FOREX] ?? false,
      );
    } else {
      filteredPerpDetail = filteredPerpDetail.filter(
        (item) =>
          !(item.categorys[PerpCategories.STOCKS] ?? false) &&
          !(item.categorys[PerpCategories.COMMODITIES] ?? false) &&
          !(item.categorys[PerpCategories.FOREX] ?? false), // Filter out stocks, commodities, and forex categories
      );
    }

    const tableData = filteredPerpDetail.map((item) => {
      return {
        ...item,
        chain: 'hyperliquid',
        perpId: item.info.perp_id,
        displaySymbol: item.info.symbol,
        fullName: item.info.name,
        maxLeverage: Number(item.state.max_leverage),
        markPx: Number(item.state.mark_px),
        midPx: Number(item.state.mid_px),
        openInterestUsd:
          Number(item.state.open_interest) * Number(item.state.oracle_px),
        funding: Number(item.state.funding),
        dayNtlVlm: Number(item.state.day_ntl_vlm),
        address: item.info.address || undefined,
        change24h:
          item.state.mark_px && item.state.prev_day_px
            ? (Number(item.state.mark_px) - Number(item.state.prev_day_px)) /
              Number(item.state.prev_day_px)
            : undefined,
      };
    });

    if (perpsData) {
      tableData.forEach((item) => {
        const perpData = perpsData[item.info.symbol];
        if (perpData) {
          item.markPx = Number(perpData.assetCtx.markPx);
          item.midPx = Number(perpData.assetCtx.midPx);
          item.openInterestUsd =
            Number(perpData.assetCtx.openInterest) *
            Number(perpData.assetCtx.oraclePx);
          item.maxLeverage = Number(perpData.universe.maxLeverage);
          item.funding = Number(perpData.assetCtx.funding);
          item.dayNtlVlm = Number(perpData.assetCtx.dayNtlVlm);
          item.change24h =
            perpData.assetCtx.markPx && perpData.assetCtx.prevDayPx
              ? (Number(perpData.assetCtx.markPx) -
                  Number(perpData.assetCtx.prevDayPx)) /
                Number(perpData.assetCtx.prevDayPx)
              : undefined;
        }
      });
    }

    return tableData;
  }, [perpList, perpsData, asset]);

  const combinedData = useMemo(() => {
    if (!IS_PROD_UAT_ENV) {
      return fullData.concat(lighterData ?? []).toSorted((a, b) => {
        return b.dayNtlVlm - a.dayNtlVlm;
      });
    } else {
      return fullData;
    }
  }, [fullData, lighterData]);

  return {
    perpsData: combinedData,
    perpsLoading: perpListLoading,
  };
};
