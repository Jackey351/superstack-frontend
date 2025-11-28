import { CollateralAsset } from 'superstack-wallet-sdk';
import { TokenView } from '@/services/OrderService/types';
import {
  CrossMarginGeneralInfoResponse,
  UserOpenPositionsResponse,
} from 'superstack-wallet-sdk';
import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { useMemo } from 'react';
import BigNumber from 'bignumber.js';
import { isValidNumber } from '@/lib/isValidNumber';

export function usePriceInfo({
  selectedCollateralToken,
  generalInfo,
  currentPosition,
  form,
}: {
  selectedCollateralToken: TokenView | null;
  generalInfo: CrossMarginGeneralInfoResponse | undefined;
  currentPosition: UserOpenPositionsResponse['positions'][number] | undefined;
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
}) {
  const collateralAmount = form.watch('core.pay.amountInNative');
  const borrowAmount = form.watch('core.receive.amountInNative');

  const collateralPrice = selectedCollateralToken?.currentPriceInUSD ?? 0;
  const collateralHVol =
    generalInfo?.collateral_info[CollateralAsset.HypercoreSpotBTC].h_vol ?? 0;
  const positionBorrowValue = BigNumber(currentPosition?.borrowed_amount ?? 0)
    .times(1)
    .plus(currentPosition?.interest_cost ?? 0);
  const currentBorrowValue = BigNumber(
    isValidNumber(borrowAmount) ? borrowAmount : 0,
  ).times(1);
  const initialLtv = positionBorrowValue.div(
    BigNumber(
      currentPosition?.collateral_assets?.[CollateralAsset.HypercoreSpotBTC]
        ?.amount ?? 0,
    )
      .times(collateralPrice)
      .times(collateralHVol),
  );
  const currentLtv = currentBorrowValue.plus(positionBorrowValue).div(
    BigNumber(collateralAmount)
      .plus(
        currentPosition?.collateral_assets?.[CollateralAsset.HypercoreSpotBTC]
          ?.amount ?? 0,
      )
      .times(collateralPrice)
      .times(collateralHVol),
  );
  const liquidationLtv = BigNumber(
    generalInfo?.collateral_info[CollateralAsset.HypercoreSpotBTC]
      .liquidation_threshold ?? 0,
  );
  const liquidationPrice = currentBorrowValue.plus(positionBorrowValue).div(
    BigNumber(collateralAmount)
      .plus(
        currentPosition?.collateral_assets?.[CollateralAsset.HypercoreSpotBTC]
          ?.amount ?? 0,
      )
      .times(collateralHVol)
      .times(liquidationLtv),
  );
  const marginCallLtv = liquidationLtv.times(0.98);
  const isCurrentLtvTooLarge = currentLtv.isGreaterThan(initialLtv);

  return useMemo(() => {
    return {
      initialLtv: !!currentPosition ? initialLtv : currentLtv,
      currentLtv,
      liquidationLtv,
      liquidationPrice,
      marginCallLtv,
      isCurrentLtvTooLarge,
    };
  }, [
    initialLtv,
    currentLtv,
    liquidationLtv,
    liquidationPrice,
    marginCallLtv,
    isCurrentLtvTooLarge,
    currentPosition,
  ]);
}
