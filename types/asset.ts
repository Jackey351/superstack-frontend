export enum AssetType {
  Crypto = 'crypto',
  Stocks = 'stocks',
}

export type Asset = AssetType.Crypto | AssetType.Stocks;
