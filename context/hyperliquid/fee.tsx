import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { hyperliquidService } from '@/services/hyperliquid';
import {
  HYPERLIQUID_BUILDER_FEE_MULTIPLIER,
  HYPERLIQUID_MAX_BUILDER_FEE,
  HYPERLIQUID_NO_FEE_USER_ID_LIST,
} from '@/constants';
import BigNumber from 'bignumber.js';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';

export function useHyperliquidFee() {
  const { wallet } = useActiveWallet();
  const { hyperliquidUserData } = useHyperliquidUserData(
    wallet?.ethereumMainAddress,
  );
  const hasBalance = useMemo(() => {
    return (
      Number(hyperliquidUserData?.clearinghouseState.withdrawable ?? 0) > 0
    );
  }, [hyperliquidUserData]);
  const isUpdatingBuilderFeeRef = useRef(false);

  const { data: feeRes, status: feeStatus } = useQuery({
    queryKey: ['hyperliquid-fee', wallet?.ethereumMainAddress ?? ''],
    queryFn: ({ queryKey: [, address] }) =>
      hyperliquidService.getInfoClient().userFees({
        user: address as `0x${string}`,
      }),
    enabled: !!wallet?.ethereumMainAddress,
  });
  const [perpsFee, setPerpsFee] = useState({
    isLoading: false,
    stakingDiscountInPercentage: 0,
    d14VolumeInUSD: 0,
    maker: 0,
    taker: 0,
    hlMaker: 0,
    hlTaker: 0,
  });
  const [spotFee, setSpotFee] = useState({
    isLoading: false,
    stakingDiscountInPercentage: 0,
    d14VolumeInUSD: 0,
    maker: 0,
    taker: 0,
    hlMaker: 0,
    hlTaker: 0,
  });

  useEffect(() => {
    const setFee = async () => {
      if (
        process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS &&
        !isUpdatingBuilderFeeRef.current &&
        wallet?.ethereumMainAddress &&
        hasBalance
      ) {
        isUpdatingBuilderFeeRef.current = true;
        hyperliquidService.orders
          ?.approveBuilderFee(
            {
              maxFeeRate: HYPERLIQUID_MAX_BUILDER_FEE,
              builder: process.env
                .NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS as `0x${string}`,
            },
            {
              mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
              isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
            },
          )
          .finally(() => {
            isUpdatingBuilderFeeRef.current = false;
          });
      }
    };
    setFee();
  }, [wallet?.ethereumMainAddress, hasBalance, wallet?.isMainUnifiedMode]);
  useEffect(() => {
    if (!feeRes) return;
    const {
      userSpotCrossRate: _userSpotCrossRate,
      userCrossRate: _userCrossRate,
      userSpotAddRate: _userSpotAddRate,
      userAddRate: _userAddRate,
      activeReferralDiscount: _activeReferralDiscount,
    } = feeRes;
    const userSpotCrossRate = Number(_userSpotCrossRate);
    const userCrossRate = Number(_userCrossRate);
    const userSpotAddRate = Number(_userSpotAddRate);
    const userAddRate = Number(_userAddRate);
    const activeReferralDiscount = Number(_activeReferralDiscount);

    const hlPerpsTakerFee = BigNumber(
      userCrossRate * (1 - activeReferralDiscount) * 100 * 1000,
    );
    const perpsTakerFee = hlPerpsTakerFee.times(
      HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(wallet?.userId ?? '')
        ? 0
        : HYPERLIQUID_BUILDER_FEE_MULTIPLIER,
    );
    const hlSpotTakerFee = BigNumber(
      userSpotCrossRate * (1 - activeReferralDiscount) * 100 * 1000,
    );
    const spotTakerFee = hlSpotTakerFee.times(
      HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(wallet?.userId ?? '')
        ? 0
        : HYPERLIQUID_BUILDER_FEE_MULTIPLIER,
    );

    const hlPerpsMakerFee =
      userAddRate > 0
        ? BigNumber(userAddRate * (1 - activeReferralDiscount) * 100 * 1000)
        : BigNumber(0);
    const perpsMakerFee = hlPerpsMakerFee.times(
      HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(wallet?.userId ?? '')
        ? 0
        : HYPERLIQUID_BUILDER_FEE_MULTIPLIER,
    );
    const hlSpotMakerFee =
      userSpotAddRate > 0
        ? BigNumber(userSpotAddRate * (1 - activeReferralDiscount) * 100 * 1000)
        : BigNumber(0);
    const spotMakerFee = hlSpotMakerFee.times(
      HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(wallet?.userId ?? '')
        ? 0
        : HYPERLIQUID_BUILDER_FEE_MULTIPLIER,
    );

    const dailyVolumeData = feeRes.dailyUserVlm.slice(0, -1);
    let totalUserCross = 0;
    let totalUserAdd = 0;
    for (const i of dailyVolumeData) {
      totalUserCross += Number(i.userCross);
      totalUserAdd += Number(i.userAdd);
    }
    const d14VolumeInUSD = totalUserCross + totalUserAdd;
    setPerpsFee({
      isLoading: false,
      stakingDiscountInPercentage:
        Number(feeRes.activeStakingDiscount.discount) * 100,
      d14VolumeInUSD: d14VolumeInUSD,
      maker: perpsMakerFee.decimalPlaces(0).toNumber(),
      taker: perpsTakerFee.decimalPlaces(0).toNumber(),
      hlMaker: hlPerpsMakerFee.decimalPlaces(0).toNumber(),
      hlTaker: hlPerpsTakerFee.decimalPlaces(0).toNumber(),
    });
    setSpotFee({
      isLoading: false,
      stakingDiscountInPercentage:
        Number(feeRes.activeStakingDiscount.discount) * 100,
      d14VolumeInUSD: d14VolumeInUSD,
      maker: spotMakerFee.decimalPlaces(0).toNumber(),
      taker: spotTakerFee.decimalPlaces(0).toNumber(),
      hlMaker: hlSpotMakerFee.decimalPlaces(0).toNumber(),
      hlTaker: hlSpotTakerFee.decimalPlaces(0).toNumber(),
    });
  }, [feeRes, wallet?.userId]);
  useEffect(() => {
    if (feeStatus === 'pending') {
      setPerpsFee((prev) => ({
        ...prev,
        isLoading: true,
      }));
      setSpotFee((prev) => ({
        ...prev,
        isLoading: true,
      }));
    }
  }, [feeStatus]);

  return {
    perpsFee,
    spotFee,
  };
}
