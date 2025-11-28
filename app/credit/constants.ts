import { BorrowedAsset, CollateralAsset } from 'superstack-wallet-sdk';

export const CREDIT_ASSET_MAP: Record<string, Record<string, string>> = {
  borrow: {
    [BorrowedAsset.HypercorePerpsUSDC]: 'USDC',
  },
  collateral: {
    [CollateralAsset.HypercoreSpotBTC]: 'BTC',
  },
};
