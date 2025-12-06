import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import {
  WebSocketSubscription,
  UserFundingParameters,
  UserFundingResponse,
  UserFundingsWsEvent,
} from '@nktkas/hyperliquid';
import BigNumber from 'bignumber.js';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Hex } from 'viem';
import { BasicNumberCell, BasicNumberHeader } from '../../cells/BasicNumber';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { useTranslations } from 'next-intl';
import { useQueries, UseQueryResult } from '@tanstack/react-query';
import { BasicTextCell } from '../../cells/BasicText';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';

const useQueryWalletAndVaultChildFundingHistory = (
  walletAddress?: string,
  vaultChildAddresses?: string[],
  {
    enabled,
  }: {
    enabled?: boolean;
  } = {},
) => {
  return useQueries({
    queries: [walletAddress, ...(vaultChildAddresses ?? [])].map((address) => ({
      queryKey: [
        'user-funding',
        { user: (address ?? '') as Hex, startTime: 0 },
      ],
      queryFn: ({ queryKey: [_, params] }) =>
        hyperliquidService
          .getInfoClient()
          .userFunding(params as UserFundingParameters),
      enabled: !!address && enabled,
      refetchOnWindowFocus: false,
    })),
    combine: useCallback(
      (data: UseQueryResult<UserFundingResponse, Error>[]) => {
        return {
          data: data
            .reduce(
              (acc, item) => acc.concat(item.data ?? []),
              [] as UserFundingResponse,
            )
            .toSorted((a, b) => b.time - a.time),
          isLoading: data.some((item) => item.isLoading),
          error: data.find((item) => item.error)?.error,
        };
      },
      [],
    ),
  });
};

export function useFundingHistoryTable({
  walletAddress,
  vaultChildAddresses,
  initialEnabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  initialEnabled: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const { data: fundingHistoryInitialData } =
    useQueryWalletAndVaultChildFundingHistory(
      walletAddress,
      vaultChildAddresses,
      {
        enabled,
      },
    );
  const [fundingHistoryData, setFundingHistoryData] = useState<
    UserFundingsWsEvent['fundings']
  >([]);
  const { perpsMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);

  const handleFundingHistoryRowClick = useCallback(
    (row: UserFundingsWsEvent['fundings'][0]) => {
      router.push(`/perps/${row.coin}`);
    },
    [router],
  );

  const fundingHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: UserFundingsWsEvent['fundings'][0]) => {
          return <DateTimeCell unixTimestamp={row.time / 1000} />;
        },
        getRawHeader: () => t('Date'),
        getRawData: (row: UserFundingsWsEvent['fundings'][0]) => {
          return new Date(row.time).toISOString();
        },
      },
      {
        header: <TokenNameHeader />,
        cell: (row: UserFundingsWsEvent['fundings'][0]) => {
          const data = getHyperliquidCoinInfo({
            symbol: row.coin,
            chain: TokenChain.HyperPerps,
            perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
            perpsMarketDataList: perpsMarketData,
            activeAssetData: undefined,
          });
          return (
            <TokenNameCell
              symbol={data?.symbol ?? ''}
              displayName={data?.displaySymbol ?? ''}
              usePerpsIcon
              isBuy={Number(row.szi) > 0}
              onClick={() => handleFundingHistoryRowClick(row)}
            />
          );
        },
        getRawHeader: () => t('Coin'),
        getRawData: (row: UserFundingsWsEvent['fundings'][0]) => {
          return row.coin ?? '';
        },
      },
      {
        header: () => t('Side'),
        headerClassName: 'min-w-20',
        cell: (row: UserFundingsWsEvent['fundings'][0]) => (
          <BasicTextCell
            text={t(Number(row.szi) > 0 ? 'Long' : 'Short')}
            align="left"
            className={`min-w-20 font-sans text-sm! ${Number(row.szi) > 0 ? 'text-green-100' : 'text-red-100'}`}
          />
        ),
      },
      {
        header: <BasicNumberHeader title={t('Size')} align="left" />,
        cell: (row: UserFundingsWsEvent['fundings'][0]) => {
          return (
            <BasicNumberCell
              amount={Math.abs(Number(row.szi))}
              suffix={` ${row.coin}`}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Size'),
        getRawData: (row: UserFundingsWsEvent['fundings'][0]) => {
          try {
            const size = Math.abs(Number(row.szi));
            return `${size} ${row.coin}`;
          } catch {
            return '';
          }
        },
      },
      {
        header: <BasicNumberHeader title={t('Payment')} align="left" />,
        cell: (row: UserFundingsWsEvent['fundings'][0]) => {
          return (
            <BasicNumberCell
              amount={row.usdc}
              prefix="$"
              colored
              align="left"
            />
          );
        },
        getRawHeader: () => t('Payment'),
        getRawData: (row: UserFundingsWsEvent['fundings'][0]) => {
          return `${Number(row.usdc) < 0 ? '-' : Number(row.usdc) > 0 ? '+' : ''}$${Math.abs(Number(row.usdc))}`;
        },
      },
      {
        header: <BasicNumberHeader title={t('Rate')} align="left" />,
        cell: (row: UserFundingsWsEvent['fundings'][0]) => {
          return (
            <BasicNumberCell
              amount={Number(row.fundingRate) * 100}
              suffix="%"
              align="left"
            />
          );
        },
        getRawHeader: () => t('Rate'),
        getRawData: (row: UserFundingsWsEvent['fundings'][0]) => {
          try {
            return `${BigNumber(Number(row.fundingRate)).multipliedBy(100).toString()}%`;
          } catch {
            return '';
          }
        },
      },
    ];
  }, [handleFundingHistoryRowClick, hyperliquidUserData, perpsMarketData, t]);

  useEffect(() => {
    if (initialEnabled) {
      setEnabled(true);
    }
  }, [initialEnabled]);
  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);
  useEffect(() => {
    if (fundingHistoryInitialData) {
      setFundingHistoryData(
        fundingHistoryInitialData
          .map((item) => ({
            ...item.delta,
            time: item.time,
          }))
          .toSorted((a, b) => b.time - a.time),
      );
    }
  }, [fundingHistoryInitialData]);

  useEffect(() => {
    if (!walletAddress) return;
    let cancelled = false;
    let unsub: WebSocketSubscription | null = null;
    hyperliquidService
      .getSubscriptionClient()
      .userFundings({ user: walletAddress as Hex }, (data) => {
        if (enabledRef.current) {
          setFundingHistoryData((prev) => {
            const newData = [...prev];
            data.fundings.forEach((i) => {
              if (
                !newData.find((j) => j.coin === i.coin && j.time === i.time)
              ) {
                newData.push(i);
              }
            });
            return newData.toSorted((a, b) => b.time - a.time);
          });
        }
      })
      .then((sub) => {
        if (cancelled) {
          sub.unsubscribe();
        } else {
          unsub = sub;
        }
      });
    return () => {
      cancelled = true;
      unsub?.unsubscribe();
    };
  }, [walletAddress]);

  return {
    fundingHistoryColumns,
    fundingHistoryData,
    fundingHistoryLoading: false,
    fundingHistoryError: null,
  };
}
