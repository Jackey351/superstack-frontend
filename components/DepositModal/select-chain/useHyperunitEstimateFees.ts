import { hyperunitEstimateFee } from '@/api/hyperunit';
import { assetDataAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { useQuery } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { useMemo } from 'react';

const tokenDecimals = {
  btc: 8,
  eth: 18,
  sol: 9,
};

const getMinutes = (eta: string) => {
  if (!eta) return eta;
  if (eta.endsWith('m')) return parseInt(eta);
  if (eta.endsWith('s')) return parseInt(eta) / 60;
  if (eta.endsWith('h')) return parseInt(eta) * 60;
  return eta;
};

const getFee = (
  fee: number | undefined,
  price: number | undefined,
  decimals: number,
) => {
  if (!fee || !price) return undefined;
  return (fee * price) / Math.pow(10, decimals);
};

export const useHyperunitEstimateFees = () => {
  const { data: estimateFeeRes, isLoading } = useQuery({
    queryKey: ['hyperunit-estimate-fee'],
    queryFn: () => hyperunitEstimateFee(),
  });

  const estimateFee = estimateFeeRes?.data;
  const useFallback = estimateFeeRes?.useFallback;
  const assetData = useAtomValue(assetDataAtom);

  const data = useMemo(() => {
    if (!assetData) return null;
    const btcPrice = Number(assetData['BTC']?.assetCtx.midPx);
    const ethPrice = Number(assetData['ETH']?.assetCtx.midPx);
    const solPrice = Number(assetData['SOL']?.assetCtx.midPx);

    const data = [
      {
        key: 'bitcoin',
        price: btcPrice,
        decimals: tokenDecimals.btc,
      },
      {
        key: 'ethereum',
        price: ethPrice,
        decimals: tokenDecimals.eth,
      },
      {
        key: 'solana',
        price: solPrice,
        decimals: tokenDecimals.sol,
      },
      {
        key: 'spl',
        price: solPrice,
        decimals: tokenDecimals.sol,
      },
    ].map(({ key, price, decimals }) => ({
      [`${key}-depositFee`]: getFee(
        estimateFee?.[key]?.[`${key}-depositFee`],
        price,
        decimals,
      ),
      [`${key}-depositEta`]: getMinutes(
        estimateFee?.[key]?.[`${key}-depositEta`],
      ),
      [`${key}-withdrawalFee`]: getFee(
        estimateFee?.[key]?.[`${key}-withdrawalFee`],
        price,
        decimals,
      ),
      [`${key}-withdrawalEta`]: getMinutes(
        estimateFee?.[key]?.[`${key}-withdrawalEta`],
      ),
    }));

    return data.reduce(
      (acc, curr) => {
        return {
          ...acc,
          ...curr,
        };
      },
      {} as Record<string, number | undefined>,
    );
  }, [estimateFee, assetData]);

  return useMemo(() => {
    return {
      data,
      useFallback,
      isLoading: isLoading || !data,
    };
  }, [data, useFallback, isLoading]);
};
