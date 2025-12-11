import { useMemo } from 'react';
import USDCIcon from '@/public/usdc.png';
import BigNumber from 'bignumber.js';
import { SubAccountTransferType } from './types';
import { useActiveWallet } from '@/context/wallet';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useQuery } from '@tanstack/react-query';
import { hyperliquidService } from '@/services/hyperliquid';
import { AccountTokenChain } from '@/components/ActiveWallet/context/useAccountTokenList';
import { getAccountInfo } from '@/services/lighter';

export interface SubAccountTransferToken {
  id: string;
  address: `0x${string}`;
  name: string;
  symbol: string;
  displaySymbol: string;
  decimals: number;
  amountUSD: string;
  amountNative: string;
  imageUrl: string;
  usdPrice: number;
  isHyperPerpsUSDC: boolean;
  isHyperSpotUSDC: boolean;
  isLighterPerpsUSDC?: boolean;
  chain: AccountTokenChain;
}

export function useTokenList({
  type,
  selectedAccountAddress,
  selectedAccountIndex,
  isOpen,
}: {
  type: SubAccountTransferType;
  selectedAccountAddress?: string;
  selectedAccountIndex?: number;
  isOpen: boolean;
}) {
  const { wallet } = useActiveWallet();
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const accountInfo = getAccountInfo(selectedAccountIndex);

  const { data: hyperliquidUserData, isLoading: isLoadingHyperliquidUserData } =
    useQuery({
      queryKey: [
        'hyperliquid-webdata',
        type === SubAccountTransferType.Deposit
          ? ((wallet?.ethereumMainAddress ?? '') as `0x${string}`)
          : ((selectedAccountAddress ?? '') as `0x${string}`),
      ],
      queryFn: ({ queryKey: [, address] }) => {
        return hyperliquidService.infoClient.webData2({
          user: address,
        });
      },
      enabled:
        isOpen &&
        (type === SubAccountTransferType.Deposit
          ? !!wallet?.ethereumMainAddress
          : !!selectedAccountAddress),
    });

  const availableTokenList = useMemo<SubAccountTransferToken[]>(() => {
    const tokens: SubAccountTransferToken[] = [];

    const perpsUsdcWithdrawable = BigNumber(
      hyperliquidUserData?.clearinghouseState?.withdrawable ?? '0',
    ).toString();
    tokens.push({
      id: 'hyper-perps-usdc',
      address: '0x0000000000000000000000000000000000000000',
      name: 'USDC (Perps)',
      symbol: 'USDC',
      displaySymbol: 'USDC',
      amountNative: perpsUsdcWithdrawable.toString(),
      decimals: 6,
      amountUSD: perpsUsdcWithdrawable.toString(),
      usdPrice: 1,
      imageUrl: USDCIcon.src,
      isHyperPerpsUSDC: true,
      isHyperSpotUSDC: false,
      chain: AccountTokenChain.HYPERCORE,
    });

    if (
      accountInfo?.available_balance &&
      Number(accountInfo.available_balance) > 0 &&
      !hyperliquidUserData?.spotState?.balances.find(
        (item) => item.coin === 'USDC',
      )
    ) {
      tokens.push({
        id: 'lighter-perps-usdc',
        address: '0x0000000000000000000000000000000000000000',
        name: 'USDC (Perps)',
        symbol: 'USDC',
        displaySymbol: 'USDC',
        amountNative: accountInfo?.available_balance ?? '0',
        decimals: 6,
        amountUSD: accountInfo?.available_balance ?? '0',
        usdPrice: 1,
        imageUrl: USDCIcon.src,
        isHyperPerpsUSDC: false,
        isHyperSpotUSDC: false,
        isLighterPerpsUSDC: true,
        chain: AccountTokenChain.LIGHTER,
      });
    }

    for (const balance of hyperliquidUserData?.spotState?.balances ?? []) {
      if (balance.coin === 'USDC') {
        const token = hyperCoreMarketData.tokens.find(
          (u) => u.name === balance.coin,
        );
        const amount = BigNumber(balance.total).minus(balance.hold).toString();
        tokens.push({
          id: 'hyper-spot-usdc',
          address: (token?.tokenId ?? '') as `0x${string}`,
          name: 'USDC (Crypto)',
          symbol: 'USDC',
          displaySymbol: 'USDC',
          amountNative: amount,
          decimals: 6,
          amountUSD: amount,
          usdPrice: 1,
          imageUrl: USDCIcon.src,
          isHyperPerpsUSDC: false,
          isHyperSpotUSDC: true,
          chain: AccountTokenChain.HYPERCORE,
        });
        if (
          accountInfo?.available_balance &&
          Number(accountInfo.available_balance) > 0
        ) {
          tokens.push({
            id: 'lighter-perps-usdc',
            address: '0x0000000000000000000000000000000000000000',
            name: 'USDC (Perps)',
            symbol: 'USDC',
            displaySymbol: 'USDC',
            amountNative: accountInfo?.available_balance ?? '0',
            decimals: 6,
            amountUSD: accountInfo?.available_balance ?? '0',
            usdPrice: 1,
            imageUrl: USDCIcon.src,
            isHyperPerpsUSDC: false,
            isHyperSpotUSDC: false,
            isLighterPerpsUSDC: true,
            chain: AccountTokenChain.LIGHTER,
          });
        }
      } else {
        const universe = hyperCoreMarketData.universe.find(
          (u) => u.tokens[0] === balance.token,
        );
        const token = getHyperliquidCoinInfo({
          universeName: universe?.name ?? '',
          chain: TokenChain.HyperCore,
          hyperCoreMarketData,
          spotBalances: hyperliquidUserData?.spotState?.balances ?? [],
        });
        if (!token) {
          continue;
        }
        const amount = BigNumber(balance.total).minus(balance.hold);
        if (amount.isLessThanOrEqualTo(0)) {
          continue;
        }
        tokens.push({
          id: `hyper-spot-${token.address}`,
          address: token.address as `0x${string}`,
          name: token.displaySymbol,
          symbol: token.symbol,
          displaySymbol: token.displaySymbol,
          amountNative: amount.toString(),
          decimals: token.sizeDecimals,
          amountUSD: amount.times(token.currentPriceInUSD).toString(),
          usdPrice: Number(token.currentPriceInUSD),
          imageUrl: token.imageUrl,
          isHyperPerpsUSDC: false,
          isHyperSpotUSDC: false,
          chain: AccountTokenChain.HYPERCORE,
        });
      }
    }
    return tokens;
  }, [
    accountInfo?.available_balance,
    hyperCoreMarketData,
    hyperliquidUserData?.clearinghouseState?.withdrawable,
    hyperliquidUserData?.spotState?.balances,
  ]);

  return useMemo(() => {
    return {
      availableTokenList,
      isLoadingHyperliquidUserData,
    };
  }, [availableTokenList, isLoadingHyperliquidUserData]);
}
