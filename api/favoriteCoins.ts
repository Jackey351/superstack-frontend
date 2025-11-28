export interface FavoriteCoin {
  coin_mint: string;
  name: string;
  symbol: string;
  image: string;
  change_percentage: number;
  change_usd: number;
}

export function getFavoriteCoins() {
  return Promise.resolve<FavoriteCoin[]>(
    Array(10).fill({
      coin_mint: '11111111111111111111111111111111',
      name: 'Test Coin',
      symbol: 'TEST',
      image:
        'https://pump.mypinata.cloud/ipfs/QmQQMkqU4r9DBoCzzKTUfeihNewvnbGq21yFEsKFCW8XA5?img-width=256&img-dpr=2&img-onerror=redirect',
      change_percentage: 10,
      change_usd: 100,
    }),
  );
}
