import {
  HYPERLIQUID_SPOT_USDC_MINT,
  HYPERLIQUID_USDC_MINT,
  SOLANA_MINT,
  SOLANA_USDC_MINT,
  USDT_MINT,
} from '@/constants';
import {
  assetDataAtom,
  spotAssetAtom,
  spotMetaCtxsByCoinNameAtom,
  webData2Atom,
} from '@/context/hyperliquid/useWebDataCtxs';
import {
  delegatorSummaryAtom,
  hyperbeatVaultListAtom,
  userVaultEquitiesAtom,
} from '@/context/vault/atom';
import { activeWalletAtom } from '@/context/wallet';
import { atom } from 'jotai';
import { uniqBy } from 'lodash-es';
import { AccountToken, AccountTokenChain } from './context/useAccountTokenList';
import {
  CollateralAsset,
  CrossMarginGeneralInfoResponse,
  UserOpenPositionsResponse,
} from 'superstack-wallet-sdk';
import { LTVStatus } from '@/lib/ltvStatus';

export const tokenListAtom = atom<AccountToken[]>([]);

export const cashListAtom = atom((get) =>
  get(tokenListAtom).filter((token) => token.symbol === 'USDC'),
);

export const totalCashAccountValueAtom = atom((get) =>
  get(cashListAtom).reduce((acc, token) => acc + Number(token.amountUSD), 0),
);

export const hyperPerpsUsdcAccountValueAtom = atom((get) => {
  const tokenList = get(tokenListAtom);
  return (tokenList || []).find((t) => t.isHyperPerpsUSDC)?.amountUSD ?? '0';
});

export const hyperPerpsUsdcAtom = atom((get) => {
  const tokenList = get(tokenListAtom);
  return (tokenList || []).find((t) => t.isHyperPerpsUSDC);
});

export const hyperSpotUsdcAtom = atom((get) => {
  const tokenList = get(tokenListAtom);
  return (tokenList || []).find((t) => t.isHyperSpotUSDC);
});

export const lighterPerpsUsdcAtom = atom((get) => {
  const tokenList = get(tokenListAtom);
  return (tokenList || []).find((t) => t.isLighterPerpsUSDC);
});

export const cryptoTokenListAtom = atom((get) => {
  const tokenList = get(tokenListAtom);
  return tokenList.filter(
    (token) =>
      token.address === SOLANA_MINT ||
      (token.address !== HYPERLIQUID_USDC_MINT &&
        token.address !== HYPERLIQUID_SPOT_USDC_MINT &&
        token.address !== '' &&
        token.address !== SOLANA_USDC_MINT &&
        token.address !== USDT_MINT &&
        Number(token.amount) > 0),
  );
});

export const cashTokenListAtom = atom((get) => {
  const tokenList = get(tokenListAtom);
  return (
    uniqBy(
      tokenList.filter(
        (token) =>
          token.isHyperPerpsUSDC ||
          token.isHyperSpotUSDC ||
          token.isSolanaUSDC ||
          token.isHYPE,
      ),
      'id',
    ) || [
      {
        address: HYPERLIQUID_USDC_MINT,
        name: 'USDC',
        symbol: 'USDC',
        decimals: 6,
        displayAmount: '0',
        amountUSD: '0',
        amount: '0',
        usdPrice: 0,
        chain: AccountTokenChain.HYPERCORE,
      },
    ]
  );
});

export const spotAccountValueAtom = atom((get) => {
  const wallet = get(activeWalletAtom);

  if (wallet?.isHyperliquidVaultEthereumAddress) {
    return 0;
  }
  const spotAsset = get(spotAssetAtom);

  const webData2 = get(webData2Atom);
  const spotMetaCtxsByCoinName = get(spotMetaCtxsByCoinNameAtom);

  const spotBalance = webData2?.spotState?.balances;

  if (!spotBalance) return 0;

  let totalBalance = 0;
  for (const asset of spotBalance || []) {
    if (asset.coin === 'USDC') {
      totalBalance += Number(asset.total);
      continue;
    }
    const spotMetaCtxs = spotMetaCtxsByCoinName?.[asset.coin];
    const universe = spotMetaCtxs?.universe?.[0];
    const assetCtx = spotAsset?.[universe?.name ?? ''];
    if (!assetCtx?.midPx) continue;
    const amount = Number(asset.total) * Number(assetCtx.midPx);
    totalBalance += amount;
  }

  return totalBalance;
});

export const perpsAccountValueAtom = atom((get) => {
  const webData2 = get(webData2Atom);
  return webData2?.clearinghouseState?.marginSummary?.accountValue ?? 0;
});

export const vaultAccountValueAtom = atom((get) => {
  const wallet = get(activeWalletAtom);
  const userVaultEquities = get(userVaultEquitiesAtom);

  if (!wallet?.isHyperliquidMainEthereumAddress) {
    return undefined;
  }

  if (userVaultEquities?.isLoading) return undefined;
  return userVaultEquities.data.reduce(
    (acc, vault) => acc + Number(vault.equity),
    0,
  );
});

export const hypeAssetAtom = atom((get) => {
  const assetData = get(assetDataAtom);
  const hype = assetData?.['HYPE'];
  if (!hype) return undefined;
  return hype;
});

export const stakingAccountValueAtom = atom((get) => {
  const delegatorSummary = get(delegatorSummaryAtom);
  if (delegatorSummary?.isLoading) return undefined;
  const hype = get(hypeAssetAtom);
  if (!hype) return undefined;
  return (
    (Number(delegatorSummary.data?.delegated ?? 0) +
      Number(delegatorSummary.data?.undelegated ?? 0) +
      Number(delegatorSummary.data?.totalPendingWithdrawal ?? 0)) *
    Number(hype.assetCtx.markPx)
  );
});

export const hyperbeatVaultAccountValueAtom = atom((get) => {
  const hyperbeatVaultList = get(hyperbeatVaultListAtom);
  if (hyperbeatVaultList.isLoading)
    return {
      isLoading: true,
      data: undefined,
    };
  return {
    isLoading: false,
    data: hyperbeatVaultList.data?.reduce(
      (acc, vault) => acc + Number(vault.balance.usd ?? 0),
      0,
    ),
  };
});

export const allVaultAccountValueAtom = atom((get) => {
  const vaultAccountValue = get(vaultAccountValueAtom);
  const stakingAccountValue = get(stakingAccountValueAtom);
  const hyperbeatVaultAccountValue = get(hyperbeatVaultAccountValueAtom);
  return (
    Number(vaultAccountValue ?? 0) +
    Number(stakingAccountValue ?? 0) +
    Number(hyperbeatVaultAccountValue.data ?? 0)
  );
});

export const allVaultAccountValueLoadingAtom = atom((get) => {
  const delegatorSummary = get(delegatorSummaryAtom);
  const userVaultEquities = get(userVaultEquitiesAtom);
  const hyperbeatVaultList = get(hyperbeatVaultListAtom);

  return (
    delegatorSummary.isLoading ||
    userVaultEquities.isLoading ||
    hyperbeatVaultList.isLoading
  );
});

export const creditAccountValueAtom = atom((get) => {
  const positions = get(creditPositionsAtom);
  const spotMetaCtxs = get(spotMetaCtxsByCoinNameAtom);
  const spotAsset = get(spotAssetAtom);
  const btcMetaCtx = spotMetaCtxs?.['UBTC'];
  const universe = btcMetaCtx?.universe?.[0];
  const btcAsset = spotAsset?.[universe?.name ?? ''];

  if (positions.isLoading || !btcAsset) return undefined;

  if (positions.positions.length === 0) return 0;

  const borrowedAmount = positions.positions.reduce(
    (r, c) => r + Number(c.borrowed_amount),
    0,
  );

  const collateralAmount = positions.positions.reduce(
    (r, c) =>
      r + Number(c.collateral_assets[CollateralAsset.HypercoreSpotBTC].amount),
    0,
  );

  const interestAmount = positions.positions.reduce(
    (r, c) => r + Number(c.interest_cost),
    0,
  );

  return (
    collateralAmount * Number(btcAsset.midPx) -
    (interestAmount + borrowedAmount)
  );
});

export const totalAccountValueAtom = atom((get) => {
  const spotAccountValue = get(spotAccountValueAtom);
  const perpsAccountValue = get(perpsAccountValueAtom);
  const allVaultAccountValue = get(allVaultAccountValueAtom);
  const creditAccountValue = get(creditAccountValueAtom);

  return (
    Number(spotAccountValue ?? 0) +
    Number(perpsAccountValue ?? 0) +
    Number(allVaultAccountValue ?? 0) +
    Number(creditAccountValue ?? 0)
  );
});

export const creditPositionsAtom = atom<{
  isLoading: boolean;
  currentLtv: number | undefined;
  status: LTVStatus | undefined;
  borrowedAmount: string | undefined;
  positions: UserOpenPositionsResponse['positions'];
}>({
  isLoading: true,
  currentLtv: undefined,
  status: undefined,
  borrowedAmount: undefined,
  positions: [],
});

export const creditGeneralInfoAtom = atom<{
  data?: CrossMarginGeneralInfoResponse;
  isLoading: boolean;
}>({
  data: undefined,
  isLoading: true,
});

export const creditMaxBorrowAmountAtom = atom<string | undefined>(undefined);
