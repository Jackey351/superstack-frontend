import { request } from '@/lib/request';

export interface TokenMetadata {
  mint: string;
  name: string;
  symbol: string;
  image: string;
  description: string;
  usd_price: number;
}
export function batchFetchTokenMetadata(tokens: string[]) {
  return request.get<TokenMetadata[]>(`/api/tokens/info`, {
    params: {
      tokens: tokens.join(','),
    },
  });
}
