/* eslint-disable @typescript-eslint/no-explicit-any */
import { requestSession } from '@/api/telegram';
import axios, {
  AxiosError,
  AxiosRequestConfig,
  AxiosResponse,
  CanceledError,
} from 'axios';
import { jwtDecode } from 'jwt-decode';
import qs from 'qs';
import { toast } from 'sonner';

const API_ERROR_TOAST_ID = 'API_ERROR_TOAST_ID';

let walletAddress = '';

export const setWalletAddress = (address: string) => {
  walletAddress = address;
};

export interface RequestConfig<R> extends AxiosRequestConfig {
  customHeaders?: boolean;
  rawResponse?: boolean;
  noToast?: boolean;
  withCredentials?: boolean;
  customResponse?: (data: AxiosResponse) => R;
  xWalletAddress?: string;
  xAccessToken?: string;
}

const instance = axios.create({});

const xAccessTokenURLList = [
  // Invite & Registration (邀请与注册)
  '/api/invite',
  '/api/enter-without-invite',
  '/api/access-code/bind',

  // Transaction Operations (交易操作)
  '/api/transaction/send',
  '/api/record/transaction',
  '/api/transaction/relay/quote',
  '/api/transaction/relay/swap',
  '/api/hyperevm/transaction/send',

  // Payment (支付)
  '/api/moonpay/sign',

  // User Settings (用户设置修改)
  '/api/watchlist',
  '/api/setting',

  // Activity Recording (活动记录)
  '/api/record/activity',

  // Rewards & Claims (奖励与领取)
  '/api/rewards/claim',
  '/api/referral/rewards/claim',

  // Notifications (通知操作)
  '/api/notifications',

  // Reflink & Referral (推荐链接与推荐操作)
  '/api/reflink',

  // Telegram (Telegram操作)
  '/api/telegram/bind',

  // PnL Share Images (盈亏分享图片操作)
  '/api/pnl/share/images',

  // Customer Wallet Info (客户钱包信息写入)
  '/api/cwi',
];

async function baseRequest<R = any>(url: string, config?: RequestConfig<R>) {
  const innerHeaders: Record<string, string> = {};
  if (!url.startsWith('http')) {
    innerHeaders['X-Wallet-Address'] = config?.xWalletAddress ?? walletAddress;
    if (
      xAccessTokenURLList.find((item) => url.includes(item)) &&
      (config?.method === 'post' || config?.method === 'delete')
    ) {
      let finalAccessToken = localStorage.getItem(
        'embedded_wallet_access_token',
      )!;
      const decoded = finalAccessToken
        ? jwtDecode(finalAccessToken)
        : undefined;
      if (!decoded?.exp || Date.now() >= Number(`${decoded.exp}000`)) {
        const res = await requestSession();
        finalAccessToken = res?.access_token ?? '';
        localStorage.setItem('embedded_wallet_access_token', finalAccessToken);
      }
      innerHeaders['x-access-token'] = config?.xAccessToken ?? finalAccessToken;
    }
  }

  config = {
    withCredentials: config?.withCredentials ?? false,
    noToast: true,
    ...config,
    headers: {
      ...config?.headers,
      ...innerHeaders,
    },
  };
  if (
    config?.headers?.['Content-Type'] === 'application/x-www-form-urlencoded' &&
    config.data
  ) {
    config.data = qs.stringify(config.data);
  }

  return instance({ url, ...config })
    .then((res) => {
      if (config?.rawResponse) {
        return res.data as R;
      }
      if (config?.customResponse) {
        return config?.customResponse(res) as R;
      }
      if (
        typeof res.data?.code === 'number' &&
        typeof res.data?.msg === 'string'
      ) {
        if (res.data?.code === 0) {
          return res.data?.data as R;
        }
        return Promise.reject(res.data);
      }
      return res.data as R;
    })
    .catch((err) => {
      if (typeof err?.code === 'number' && typeof err?.msg === 'string') {
        if (err?.code !== 0) {
          if (!config?.noToast) {
            const errMsg =
              err?.msg ??
              err?.detail ??
              'Something went wrong. Please try again later.';
            if (typeof window !== 'undefined') {
              toast.error(errMsg, {
                id: API_ERROR_TOAST_ID,
              });
            }
          }
        }
      } else if (err instanceof AxiosError) {
        if (err instanceof CanceledError) {
          throw err;
        }
        if (err.status === 401 || err.response?.status === 401) {
          if (!config?.noToast) {
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new Event('session-expired'));
            }
          }
        } else {
          if (!config?.noToast) {
            const errMsg =
              err.message ?? 'Something went wrong. Please try again later.';
            if (typeof window !== 'undefined') {
              toast.error(errMsg, {
                id: API_ERROR_TOAST_ID,
              });
            }
          }
        }
      } else if (err instanceof Error) {
        if (!config?.noToast) {
          const errMsg =
            err.message ?? 'Something went wrong. Please try again later.';
          if (typeof window !== 'undefined') {
            toast.error(errMsg, {
              id: API_ERROR_TOAST_ID,
            });
          }
        }
      } else {
        if (!config?.noToast) {
          const errMsg =
            err.message ?? 'Something went wrong. Please try again later.';
          if (typeof window !== 'undefined') {
            toast.error(errMsg, {
              id: API_ERROR_TOAST_ID,
            });
          }
        }
      }
      throw err;
    });
}

export const request = {
  baseRequest,
  get: <R = any>(url: string, config?: RequestConfig<R>) =>
    baseRequest(url, {
      ...config,
      method: 'get',
      baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    }),
  post: <R = any>(url: string, config?: RequestConfig<R>) =>
    baseRequest(url, {
      ...config,
      method: 'post',
      baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    }),
  put: <R = any>(url: string, config?: RequestConfig<R>) =>
    baseRequest(url, {
      ...config,
      method: 'put',
      baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    }),
  delete: <R = any>(url: string, config?: RequestConfig<R>) =>
    baseRequest(url, {
      ...config,
      method: 'delete',
      baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    }),
};
