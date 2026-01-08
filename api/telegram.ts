import { request } from '@/lib/request';
import { getBaseUrl } from '@/constants';

const baseURL = getBaseUrl().walletServiceBaseUrl;

export interface SessionResponse {
  id: string;
  wallets: {
    id: string;
    address: string;
    network: string;
    wallet_type: string;
  }[];
  social_links: {
    [key: string]: string;
  }[];
  access_token: string;
}

export interface TelegramInfoData {
  telegram_bot_username: string;
  telegram_user?: {
    id: number;
    firstname: string;
    lastname?: string;
    username?: string;
  } | null;
}

export function requestTelegramOauthInit(data: {
  provider: string;
  redirect_uri: string;
}) {
  return request.post<{
    auth_url?: string;
    error?: string;
  }>(`${baseURL}/oauth/init`, {
    data: {
      ...data,
      state: 'random-state-string1',
      code_challenge: 'SHA256-hash-of-code-verifier',
    },
    withCredentials: true,
  });
}

export function requestTelegramOauthBind(data: {
  type: 'TelegramOauth';
  data: {
    state: string;
    code: string;
    code_verifier: string;
  };
}) {
  return request.post<SessionResponse>(`${baseURL}/bind`, {
    data,
    withCredentials: true,
  });
}

export function requestTelegramBind(data: {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}) {
  return request.post<SessionResponse>(`${baseURL}/bind`, {
    data: {
      type: 'Telegram',
      data,
    },
    withCredentials: true,
  });
}

export function requestSession() {
  return request.get<SessionResponse>(`${baseURL}/session`, {
    withCredentials: true,
  });
}

export function requestTelegramInfo(wallet_address: string) {
  return request.get<TelegramInfoData>(`/api/telegram/info`, {
    params: { wallet_address },
  });
}

export function requestTelegramBindV2(data: {
  wallet_address: string;
  state: string;
  telegram_id: number;
}) {
  return request.post(`/api/telegram/bind`, {
    data,
  });
}
