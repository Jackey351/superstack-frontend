import { useMemo } from 'react';
import USDCIcon from '@/public/usdc.png';
import HypeIcon from '@/public/hyperliquid.webp';
import BigNumber from 'bignumber.js';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { usePositions } from '@/context/positions/usePositions';
import { VaultActionsType } from '../types';
import { useVault } from '@/hooks/use-vault';
import { useCoinPrice } from '@/hooks/use-coin-price';
import { VaultActionsToken } from '.';

export function useHyperliquidTokenList({
  type,
  selectedVaultAddress,
  selectedValidatorAddress,
}: {
  type: VaultActionsType;
  selectedVaultAddress?: string;
  selectedValidatorAddress?: string;
}) {
  const { hypercorePositionsData } = usePositions();
  const { hyperliquidAccountInfo } = useHyperliquidAccountInfo();
  const {
    vault: { userVaultEquities, userVaultsDetails },
    stake: { validatorsList, delegatorSummary, availableToStakeInNative },
  } = useVault();
  const { hypeToUsdc, hypeWeiDecimals } = useCoinPrice();

  const availableTokenList = useMemo<VaultActionsToken[]>(() => {
    switch (type) {
      case VaultActionsType.Create:
      case VaultActionsType.Deposit: {
        const perpsUsdcWithdrawable = BigNumber(
          hyperliquidAccountInfo?.withdrawable ?? '0',
        )
          .decimalPlaces(2, BigNumber.ROUND_DOWN)
          .toString();
        const spotUsdc = hypercorePositionsData.find(
          (token) => token.coin === 'USDC',
        );
        const spotUsdcAmount = BigNumber(spotUsdc?.total ?? '0')
          .minus(spotUsdc?.hold ?? '0')
          .decimalPlaces(2, BigNumber.ROUND_DOWN)
          .toString();
        return [
          {
            id: 'hyper-perps-usdc',
            name: 'USDC (Perps)',
            symbol: 'USDC',
            hypercoreAddress: '',
            amountNative: perpsUsdcWithdrawable.toString(),
            decimals: 2,
            hyperevmDecimals: 2,
            amountUSD: perpsUsdcWithdrawable.toString(),
            hyperevmAmountNative: '0',
            hyperevmAmountUSD: '0',
            usdPrice: 1,
            imageUrl: USDCIcon.src,
            isHyperPerpsUSDC: true,
            isHyperSpotUSDC: false,
            hypercoreIndex: -1,
            isHYPE: false,
          },
          {
            id: 'hyper-spot-usdc',
            name: 'USDC (Crypto)',
            symbol: 'USDC',
            hypercoreAddress: '',
            decimals: 2,
            amountNative: spotUsdcAmount.toString(),
            amountUSD: spotUsdcAmount.toString(),
            hyperevmDecimals: 2,
            hyperevmAmountNative: '0',
            hyperevmAmountUSD: '0',
            usdPrice: 1,
            imageUrl: USDCIcon.src,
            isHyperPerpsUSDC: false,
            isHyperSpotUSDC: true,
            hypercoreIndex: -1,
            isHYPE: false,
          },
        ];
      }
      case VaultActionsType.Withdraw: {
        return userVaultEquities
          .filter(
            (vault) =>
              vault.vaultAddress.toLowerCase() ===
              selectedVaultAddress?.toLowerCase(),
          )
          .map((vault) => {
            const vaultDetail = userVaultsDetails.data.find(
              (vault) =>
                vault?.vaultAddress.toLowerCase() ===
                selectedVaultAddress?.toLowerCase(),
            );
            return {
              id: vault.vaultAddress,
              name: 'USDC',
              symbol: 'USDC',
              hypercoreAddress: '',
              decimals: 2,
              amountNative: BigNumber(vaultDetail?.maxWithdrawable ?? '0')
                .decimalPlaces(2, BigNumber.ROUND_DOWN)
                .toString(),
              amountUSD: BigNumber(vaultDetail?.maxWithdrawable ?? '0')
                .decimalPlaces(2, BigNumber.ROUND_DOWN)
                .toString(),
              hyperevmDecimals: 2,
              hyperevmAmountNative: '0',
              hyperevmAmountUSD: '0',
              usdPrice: 1,
              imageUrl: USDCIcon.src,
              isHyperPerpsUSDC: false,
              isHyperSpotUSDC: false,
              hypercoreIndex: -1,
              isHYPE: false,
            };
          });
      }
      case VaultActionsType.Stake: {
        return [
          {
            id: 'hype',
            name: 'HYPE',
            symbol: 'HYPE',
            hypercoreAddress: '',
            decimals: hypeWeiDecimals,
            amountNative: availableToStakeInNative.toString(),
            amountUSD: (
              availableToStakeInNative * Number(hypeToUsdc)
            ).toString(),
            hyperevmDecimals: hypeWeiDecimals,
            hyperevmAmountNative: '0',
            hyperevmAmountUSD: '0',
            usdPrice: Number(hypeToUsdc),
            imageUrl: HypeIcon.src,
            isHyperPerpsUSDC: false,
            isHyperSpotUSDC: false,
            hypercoreIndex: -1,
            isHYPE: true,
          },
        ];
      }
      case VaultActionsType.Unstake: {
        if (!selectedValidatorAddress) return [];
        const validator = validatorsList.data.find(
          (validator) =>
            validator.validator.toLowerCase() ===
            selectedValidatorAddress?.toLowerCase(),
        );
        if (!validator) return [];
        return [
          {
            id: 'hype',
            name: 'HYPE',
            symbol: 'HYPE',
            hypercoreAddress: '',
            decimals: hypeWeiDecimals,
            amountNative: validator.userStake,
            amountUSD: BigNumber(validator.userStake)
              .times(hypeToUsdc)
              .toString(),
            hyperevmDecimals: hypeWeiDecimals,
            hyperevmAmountNative: '0',
            hyperevmAmountUSD: '0',
            usdPrice: Number(hypeToUsdc),
            imageUrl: HypeIcon.src,
            isHyperPerpsUSDC: false,
            isHyperSpotUSDC: false,
            hypercoreIndex: -1,
            isHYPE: true,
          },
        ];
      }
      case VaultActionsType.WithdrawToSpot: {
        return [
          {
            id: 'hype',
            name: 'HYPE',
            symbol: 'HYPE',
            hypercoreAddress: '',
            decimals: hypeWeiDecimals,
            amountNative: delegatorSummary.data.undelegated,
            amountUSD: BigNumber(delegatorSummary.data.undelegated)
              .times(hypeToUsdc)
              .toString(),
            hyperevmDecimals: hypeWeiDecimals,
            hyperevmAmountNative: '0',
            hyperevmAmountUSD: '0',
            usdPrice: Number(hypeToUsdc),
            imageUrl: HypeIcon.src,
            isHyperPerpsUSDC: false,
            isHyperSpotUSDC: false,
            hypercoreIndex: -1,
            isHYPE: true,
          },
        ];
      }
      default: {
        return [];
      }
    }
  }, [
    availableToStakeInNative,
    delegatorSummary.data.undelegated,
    hypeToUsdc,
    hypeWeiDecimals,
    hypercorePositionsData,
    hyperliquidAccountInfo?.withdrawable,
    selectedValidatorAddress,
    selectedVaultAddress,
    type,
    userVaultEquities,
    userVaultsDetails.data,
    validatorsList.data,
  ]);

  return availableTokenList;
}
