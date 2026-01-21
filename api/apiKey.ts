import { request } from '@/lib/request';
import { getBaseUrl } from '@/constants';

const { walletServiceBaseUrl: baseURL } = getBaseUrl();

export interface ApiKeyCreateResponse {
  id: string;
  name: string;
  api_key: string;
  created_at: number[];
  expires_at: number[];
}

/**
 * When performing a list query, the information for each key is displayed.
 */
export interface ApiKeyListItem {
  id: string;
  name: string;
  key_prefix: string;
  created_at: number[];
  expires_at: number[];
  is_active: boolean;
  permissions: number;
}

export function requestCreateApiKey(data: {
  name: string;
  expires_at: number[];
  ip_whitelist?: string[];
  permissions?: number;
}) {
  return request.post<ApiKeyCreateResponse>(`${baseURL}/api/keys`, {
    data,
    withCredentials: true,
  });
}

export function requestListApiKeys() {
  return request.get<ApiKeyListItem[]>(`${baseURL}/api/keys`, {
    withCredentials: true,
  });
}

export function requestDeleteApiKey(keyId: string) {
  return request.delete(`${baseURL}/api/keys/${keyId}`, {
    withCredentials: true,
  });
}

export function requestActivateOrDeactivateApiKey(
  keyId: string,
  isActive: boolean,
) {
  return request.put(`${baseURL}/api/keys/${keyId}/toggle`, {
    data: { is_active: isActive },
    withCredentials: true,
  });
}
