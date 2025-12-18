import { useQueryCrossMarginGeneralInfo } from '@/app/credit/hooks/useQueryCrossMarginGeneralInfo';
import { useQueryCrossMarginOpenPositions } from '@/app/credit/hooks/useQueryCrossMarginOpenPositions';
import { getLTVStatus } from '@/lib/ltvStatus';
import { useQuery } from '@tanstack/react-query';
import { useAtomValue, useSetAtom } from 'jotai';
import { useEffect, useMemo } from 'react';
import { useActiveWallet } from 'superstack-wallet-sdk';
import {
  creditGeneralInfoAtom,
  creditMaxBorrowAmountAtom,
  creditPositionsAtom,
  cryptoTokenListAtom,
} from '../atoms';

export const useSetCrossMarginData = () => {
  // refetch every 30 seconds to get the latest crossmargin general info
  const { data: generalInfo, isLoading: generalInfoLoading } =
    useQueryCrossMarginGeneralInfo({
      refetchInterval: 30000,
    });

  const { wallet } = useActiveWallet();
  const cryptoTokenList = useAtomValue(cryptoTokenListAtom);

  const availableCollateral = useMemo(() => {
    return cryptoTokenList?.find((token) => token.symbol === 'UBTC')
      ?.displayAmount;
  }, [cryptoTokenList]);

  const { data: borrowQuote } = useQuery({
    queryKey: [
      'cross-margin-fetch-borrow-qoute',
      {
        collateral_assets: {
          // [CollateralAsset.HypercoreSpotBTC]: availableCollateral,
          BTC: availableCollateral,
        },
      },
    ],
    queryFn: () => undefined,
    enabled: false && Boolean(availableCollateral && wallet),
    // queryFn: ({ queryKey: [, params] }) =>
    //   wallet?.getCrossMarginBorrowQuote(params),
    refetchInterval: 30000,
  });

  const { data: creditPositions, isLoading } =
    useQueryCrossMarginOpenPositions();
  const setCreditPositions = useSetAtom(creditPositionsAtom);
  const setCreditGeneralInfo = useSetAtom(creditGeneralInfoAtom);
  const setCreditMaxBorrowAmount = useSetAtom(creditMaxBorrowAmountAtom);

  useEffect(() => {
    if (!borrowQuote) {
      setCreditMaxBorrowAmount(undefined);
    } else {
      // setCreditMaxBorrowAmount(
      //   Math.min(
      //     Number(borrowQuote.max_borrowed_amount ?? 0),
      //     Number(
      //       generalInfo?.borrowed_info.HypercorePerpsUSDC.available_amount ?? 0,
      //     ),
      //   ).toString(),
      // );
    }
  }, [borrowQuote, setCreditMaxBorrowAmount, generalInfo]);

  useEffect(() => {
    setCreditGeneralInfo({
      data: generalInfo,
      isLoading: generalInfoLoading,
    });
  }, [generalInfo, setCreditGeneralInfo, generalInfoLoading]);

  useEffect(() => {
    if (!isLoading) {
      // use the first position to get the total LTV, because there is only one position
      // const current_ltv = creditPositions?.positions[0]?.current_ltv;
      // const margin_call_ltv = creditPositions?.positions[0]?.margin_call_ltv;
      // const liquidation_ltv = creditPositions?.positions[0]?.liquidation_ltv;
      // const borrowed_amount = creditPositions?.positions[0]?.borrowed_amount;

      setCreditPositions({
        isLoading: false,
        currentLtv: 0,
        borrowedAmount: '0',
        status: getLTVStatus(0, 0, 0),
        positions: [],
      });
    }
  }, [creditPositions, isLoading, setCreditPositions]);
};
