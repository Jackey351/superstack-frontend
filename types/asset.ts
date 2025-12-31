export enum AssetType {
  Crypto = 'crypto',
  Stocks = 'stocks',
  Commodities = 'commodities',
  Forex = 'forex',
}

export type Asset =
  | AssetType.Crypto
  | AssetType.Stocks
  | AssetType.Commodities
  | AssetType.Forex;
