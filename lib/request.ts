/* eslint-disable @typescript-eslint/no-explicit-any */
import { requestSession } from '@/api/telegram';
import { getBaseUrl } from '@/constants';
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

const instance = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
});

const ACCESS_TOKEN_STORAGE_KEY = 'embedded_wallet_access_token';

const getStoredAccessToken = () => {
  if (typeof window === 'undefined') {
    return '';
  }
  return localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY) ?? '';
};

const setStoredAccessToken = (token?: string) => {
  if (typeof window === 'undefined') {
    return;
  }
  if (token) {
    localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  }
};

const isTokenExpired = (token?: string) => {
  if (!token) {
    return true;
  }
  try {
    const decoded = jwtDecode(token);
    if (!decoded?.exp) {
      return true;
    }
    return Date.now() >= Number(`${decoded.exp}000`);
  } catch {
    return true;
  }
};

const refreshAccessToken = async (token?: string) => {
  const walletServiceBaseUrl = getBaseUrl().walletServiceBaseUrl;
  if (!walletServiceBaseUrl) {
    return '';
  }

  try {
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await axios.post(
      `${walletServiceBaseUrl}/jwt/refresh`,
      token ? { token } : undefined,
      {
        headers,
        withCredentials: true,
      },
    );
    return res?.data?.access_token ?? '';
  } catch {
    return '';
  }
};

async function baseRequest<R = any>(url: string, config?: RequestConfig<R>) {
  const innerHeaders: Record<string, string> = {};
  if (!url.startsWith('http')) {
    innerHeaders['X-Wallet-Address'] = config?.xWalletAddress ?? walletAddress;
    let finalAccessToken = config?.xAccessToken ?? getStoredAccessToken();
    if (finalAccessToken && isTokenExpired(finalAccessToken)) {
      const refreshed = await refreshAccessToken(finalAccessToken);
      if (refreshed) {
        finalAccessToken = refreshed;
        setStoredAccessToken(finalAccessToken);
      } else {
        const res = await requestSession();
        finalAccessToken = res?.access_token ?? '';
        setStoredAccessToken(finalAccessToken);
      }
    }
    if (finalAccessToken) {
      innerHeaders.Authorization = `Bearer ${finalAccessToken}`;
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
