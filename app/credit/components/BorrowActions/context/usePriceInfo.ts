/* eslint-disable @typescript-eslint/no-explicit-any */
// import { useActiveWallet } from 'superstack-wallet-sdk';
import { TokenView } from '@/services/OrderService/types';
import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { useMemo } from 'react';
import BigNumber from 'bignumber.js';
// import { isValidNumber } from '@/lib/isValidNumber';
// import { useQuery } from '@tanstack/react-query';

export function usePriceInfo(
  {
    // selectedCollateralToken,
    // generalInfo,
    // currentPosition,
    // form,
    // isOpen,
  }: {
    selectedCollateralToken: TokenView | null;
    generalInfo: any | undefined;
    currentPosition: any | undefined;
    form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
    isOpen: boolean;
  },
) {
  // const { wallet } = useActiveWallet();
  // const { data: borrowQuote, isLoading } = useQuery({
  //   queryKey: [
  //     'cross-margin-fetch-borrow-qoute',
  //     // {
  //     //   collateral_assets: { [CollateralAsset.HypercoreSpotBTC]: '0.01' },
  //     // },
  //   ],
  //   // queryFn: ({ queryKey: [, params] }) => {
  //   //   return wallet?.getCrossMarginBorrowQuote(params);
  //   // },
  //   enabled: !!wallet && isOpen,
  //   refetchInterval: 10000,
  // });

  // const collateralAmount = form.watch('core.pay.amountInNative');
  // const borrowAmount = form.watch('core.receive.amountInNative');

  // const collateralPrice = selectedCollateralToken?.currentPriceInUSD ?? 0;
  // const collateralHVol =
  // generalInfo?.collateral_info[CollateralAsset.HypercoreSpotBTC].h_vol ?? 0;
  // const positionBorrowValue = BigNumber(currentPosition?.borrowed_amount ?? 0)
  //   .times(1)
  //   .plus(currentPosition?.interest_cost ?? 0);

  // const currentBorrowValue = BigNumber(
  //   isValidNumber(borrowAmount) ? borrowAmount : 0,
  // ).times(1);
  // const initialLtv = BigNumber(borrowQuote?.max_borrowed_amount ?? 0).div(
  //   BigNumber(
  //     borrowQuote?.collateral_asset_infos?.[CollateralAsset.HypercoreSpotBTC]
  //       ?.amount ?? 0,
  //   )
  //     .times(collateralPrice)
  //     .times(collateralHVol),
  // );
  // const currentLtv = currentBorrowValue.plus(positionBorrowValue).div(
  //   BigNumber(collateralAmount)
  //     .plus(
  //       currentPosition?.collateral_assets?.[CollateralAsset.HypercoreSpotBTC]
  //         ?.amount ?? 0,
  //     )
  //     .times(collateralPrice)
  //     .times(collateralHVol),
  // );
  // const liquidationLtv = BigNumber(
  //   generalInfo?.collateral_info[CollateralAsset.HypercoreSpotBTC]
  //     .liquidation_threshold ?? 0,
  // );
  // const liquidationPrice = currentBorrowValue.plus(positionBorrowValue).div(
  //   BigNumber(collateralAmount)
  //     .plus(
  //       currentPosition?.collateral_assets?.[CollateralAsset.HypercoreSpotBTC]
  //         ?.amount ?? 0,
  //     )
  //     .times(collateralHVol)
  //     .times(liquidationLtv),
  // );
  const initialLtv = BigNumber(0);
  const marginCallLtv = BigNumber(0);
  const liquidationLtv = BigNumber(0);
  const currentLtv = BigNumber(0);
  const liquidationPrice = BigNumber(0);
  const isCurrentLtvTooLarge = currentLtv.isGreaterThan(initialLtv);

  return useMemo(() => {
    return {
      initialLtv,
      currentLtv,
      liquidationLtv,
      liquidationPrice,
      marginCallLtv,
      isCurrentLtvTooLarge,
      isLoading: false,
    };
  }, [
    initialLtv,
    currentLtv,
    liquidationLtv,
    liquidationPrice,
    marginCallLtv,
    isCurrentLtvTooLarge,
  ]);
}
