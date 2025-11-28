import { request } from '@/lib/request';

export interface CoinPrice {
  token_mint: string;
  usd_price: number;
}

export function getPrice(params: {
  token_mint?: string;
  wallet_address?: string;
}) {
  return request.get<CoinPrice[]>('/api/price', {
    params: params,
  });
}

export function getSolPrice() {
  return request.get<CoinPrice>('/api/sol-price');
}
