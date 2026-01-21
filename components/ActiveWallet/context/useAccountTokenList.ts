import { HYPE_DECIMALS, IS_PROD_ENV, IS_UAT_ENV } from '@/constants';
import { useActiveWallet } from '@/context/wallet';
import { useBalance } from '@/hooks/use-balance';
import { useCoinPrice } from '@/hooks/use-coin-price';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { usePositions } from '@/hooks/use-positions';
import { getAccountInfo } from '@/services/lighter';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import BigNumber from 'bignumber.js';
import { useSetAtom } from 'jotai';
import isEqual from 'lodash-es/isEqual';
import { useEffect, useMemo, useRef, useState } from 'react';
import { tokenListAtom } from '../atoms';
import {
  AccountToken,
  AccountTokenChain,
  HYPE_TOKEN,
  HYPER_PERPS_USDC,
  HYPER_SPOT_USDC,
  hyperEVMTokenAddressMap,
  LIGHTER_PERPS_USDC,
  SOL_TOKEN,
} from './tokenPresets';

export interface ParsedTokenAccount {
  info: {
    isNative: boolean;
    mint: string;
    owner: string;
    state: string;
    tokenAmount: {
      amount: string;
      decimals: number;
      uiAmount: number;
      uiAmountString: string;
    };
  };
  type: string;
}

export function useAccountTokenList() {
  const { wallet } = useActiveWallet();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { hypercorePositionsData } = usePositions();

  const hypercoreSpotBalances = useMemo(() => {
    const list = [] as AccountToken[];
    for (const position of hypercorePositionsData.filter(
      (position) => position.coin !== 'USDC',
    )) {
      const universe = hyperCoreMarketData.universe.find(
        (u) => u.tokens[0] === position.token,
      );
      if (!universe) {
        continue;
      }
      const token = getHyperliquidCoinInfo({
        universeName: universe.name,
        chain: TokenChain.HyperCore,
        hyperCoreMarketData,
        spotBalances: hyperliquidUserData?.spotBalances ?? [],
      });

      if (!token) {
        continue;
      }
      const amountNative = BigNumber(position.originalTotal).minus(
        position.hold,
      );

      const hyperEVMToken =
        hyperEVMTokenAddressMap[
          token.symbol as keyof typeof hyperEVMTokenAddressMap
        ];
      let rest;
      if (hyperEVMToken) {
        const { hypercoreAddress: address, ..._rest } = hyperEVMToken;
        rest = _rest;
      }

      list.push({
        id: `hypercore-${token.address}`,
        address: token.address,
        universeName: token.universeName,
        displaySymbol: token.displaySymbol,
        name: token.symbol,
        symbol: token.symbol,
        decimals: token.priceDecimals,
        displayAmount: amountNative.toString(),
        amountUSD: amountNative.times(token.currentPriceInUSD).toString(),
        amount: amountNative.times(10 ** token.sizeDecimals).toString(),
        chain: AccountTokenChain.HYPERCORE,
        imageUrl: token.imageUrl,
        usdPrice: Number(token.currentPriceInUSD),
        pairName: token.pairNameForHypercore,
        isHyperPerpsUSDC: false,
        isHyperSpotUSDC: false,
        isSolanaUSDC: false,
        isSOL: false,
        isHYPE: false,
        ...rest,
      });
    }
    return list;
  }, [
    hypercorePositionsData,
    hyperCoreMarketData,
    hyperliquidUserData?.spotBalances,
  ]);

  const { solToUsdc, hypeToUsdc } = useCoinPrice();
  const { hyperliquidAccountInfo } = useHyperliquidAccountInfo();
  const accountInfo = getAccountInfo();
  const hyperUsdcWithdrawable = BigNumber(
    hyperliquidAccountInfo?.withdrawable ?? '0',
  )
    .decimalPlaces(2, BigNumber.ROUND_DOWN)
    .toString();
  const hyperUsdcTotal = BigNumber(
    hyperliquidAccountInfo?.marginSummary?.accountValue ?? '0',
  )
    .minus(hyperliquidAccountInfo?.marginSummary?.totalMarginUsed ?? '0')
    .toString();

  const { solBalance, hypeBalance, refetchSolBalance } = useBalance();
  const setFinalTokenList = useSetAtom(tokenListAtom);
  const lastTokenListRef = useRef<AccountToken[] | null>(null);
  const [solToken, setSolToken] = useState<AccountToken>(SOL_TOKEN);
  const [hyperPerpsUsdcToken, setHyperPerpsUsdcToken] =
    useState<AccountToken>(HYPER_PERPS_USDC);
  const [hyperSpotUsdcToken, setHyperSpotUsdcToken] =
    useState<AccountToken>(HYPER_SPOT_USDC);
  const [lighterPerpsUsdcToken, setLighterPerpsUsdcToken] =
    useState<AccountToken>(LIGHTER_PERPS_USDC);
  const [_hypeToken, setHypeToken] = useState<AccountToken>(HYPE_TOKEN);

  useEffect(() => {
    setHyperPerpsUsdcToken((prev) => ({
      ...prev,
      displayAmount: hyperUsdcTotal.toString(),
      amountUSD: hyperUsdcTotal.toString(),
      amount: BigNumber(hyperUsdcTotal)
        .times(10 ** 6)
        .toString(),
      displayWithdrawableAmount: hyperUsdcWithdrawable,
      withdrawable: hyperUsdcWithdrawable,
      tokenId:
        hyperEVMTokenAddressMap[
          prev.symbol as keyof typeof hyperEVMTokenAddressMap
        ]?.hypercoreAddress,
      tokenAddress:
        hyperEVMTokenAddressMap[
          prev.symbol as keyof typeof hyperEVMTokenAddressMap
        ]?.tokenAddress,
      systemAddress:
        hyperEVMTokenAddressMap[
          prev.symbol as keyof typeof hyperEVMTokenAddressMap
        ]?.systemAddress,
    }));
  }, [hyperUsdcTotal, hyperUsdcWithdrawable]);

  useEffect(() => {
    const availableBalance = accountInfo?.available_balance ?? '0';
    // const availableBalance = '0.01';
    setLighterPerpsUsdcToken((prev) => ({
      ...prev,
      displayAmount: availableBalance,
      amountUSD: availableBalance,
      amount: availableBalance,
      displayWithdrawableAmount: availableBalance,
      withdrawable: availableBalance,
    }));
  }, [accountInfo?.available_balance]);

  useEffect(() => {
    const usdc = hypercorePositionsData.find((token) => token.coin === 'USDC');
    if (!usdc) {
      setHyperSpotUsdcToken((prev) => ({
        ...prev,
        displayAmount: '0',
        amountUSD: '0',
        amount: '0',
        withdrawable: '0',
        displayWithdrawableAmount: '0',
      }));
      return;
    }
    const amount = BigNumber(usdc.originalTotal).minus(usdc.hold);
    setHyperSpotUsdcToken((prev) => ({
      ...prev,
      displayAmount: amount.toString(),
      amountUSD: amount.toString(),
      amount: amount.times(10 ** 6).toString(),
      withdrawable: amount.decimalPlaces(2, BigNumber.ROUND_DOWN).toString(),
      displayWithdrawableAmount: amount
        .decimalPlaces(2, BigNumber.ROUND_DOWN)
        .toString(),
      tokenId:
        hyperEVMTokenAddressMap[
          prev.symbol as keyof typeof hyperEVMTokenAddressMap
        ]?.hypercoreAddress,
      tokenAddress:
        hyperEVMTokenAddressMap[
          prev.symbol as keyof typeof hyperEVMTokenAddressMap
        ]?.tokenAddress,
      systemAddress:
        hyperEVMTokenAddressMap[
          prev.symbol as keyof typeof hyperEVMTokenAddressMap
        ]?.systemAddress,
    }));
  }, [hypercorePositionsData]);

  useEffect(() => {
    setHypeToken((prev) => ({
      ...prev,
      displayAmount: hypeBalance ?? '0',
      amountUSD: BigNumber(hypeBalance).times(hypeToUsdc).toString(),
      amount: BigNumber(hypeBalance)
        .times(10 ** HYPE_DECIMALS)
        .toString(),
      usdPrice: parseFloat(hypeToUsdc),
    }));
  }, [hypeBalance, hypeToUsdc]);

  useEffect(() => {
    setSolToken((prev) => ({
      ...prev,
      displayAmount: solBalance.toString(),
      amountUSD: BigNumber(solToUsdc).times(solBalance).toString(),
      amount: solBalance.toString(),
      usdPrice: parseFloat(solToUsdc),
    }));
  }, [solBalance, solToUsdc]);

  const _finalTokenList = useMemo<AccountToken[]>(() => {
    const list = [
      hyperPerpsUsdcToken,
      hyperSpotUsdcToken,
      !IS_PROD_ENV && lighterPerpsUsdcToken,
      !IS_PROD_ENV &&
        !IS_UAT_ENV &&
        !wallet?.isHyperliquidVaultEthereumAddress &&
        !wallet?.isHyperliquidSubAccountEthereumAddress,
      !IS_PROD_ENV &&
        !IS_UAT_ENV &&
        !wallet?.isHyperliquidVaultEthereumAddress &&
        !wallet?.isHyperliquidSubAccountEthereumAddress &&
        solToken,
      ...hypercoreSpotBalances,
    ].filter(Boolean) as AccountToken[];
    return list.sort(
      (a, b) =>
        Number(b.amountUSD) - Number(a.amountUSD) ||
        (a?.name?.localeCompare?.(b?.name ?? '') ?? 0),
    );
  }, [
    hypercoreSpotBalances,
    hyperPerpsUsdcToken,
    hyperSpotUsdcToken,
    lighterPerpsUsdcToken,
    solToken,
    wallet?.isHyperliquidVaultEthereumAddress,
    wallet?.isHyperliquidSubAccountEthereumAddress,
  ]);

  useEffect(() => {
    const refetch = () => {
      refetchSolBalance();
    };
    window.addEventListener('refetch-sol-token-accounts', refetch);
    return () => {
      window.removeEventListener('refetch-sol-token-accounts', refetch);
    };
  }, [refetchSolBalance]);

  useEffect(() => {
    if (
      lastTokenListRef.current &&
      isEqual(lastTokenListRef.current, _finalTokenList)
    ) {
      return;
    }
    lastTokenListRef.current = _finalTokenList;
    setFinalTokenList(_finalTokenList);
  }, [_finalTokenList, setFinalTokenList]);

  return {
    tokenList: _finalTokenList,
  };
}

export { AccountTokenChain };
export type { AccountToken };
