import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

export function generateRandom32Char() {
  return uuidv4().replace(/-/g, '');
}

const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_WALLET_BASE_URL}`,
  headers: {
    'Content-Type': 'application/json',
  },
});
export async function initExport(user_nonce: string): Promise<string> {
  const res = await api.post(
    `/export/init`,
    {
      user_nonce,
    },
    {
      withCredentials: true,
    },
  );
  const { server_nonce } = res.data;
  return server_nonce;
}

export interface ExportResponse {
  user_id: string;
  wallets: {
    network: string;
    address: string;
    private_key: string;
    wallet_set: 'Main' | 'Forward-0' | string;
  }[];
}

export async function finalExport(
  user_nonce: string,
  server_nonce: string,
  is_export: boolean, // is_export = true for export, false for query
): Promise<ExportResponse> {
  const res = await api.post(
    `/export/final`,
    {
      user_nonce,
      server_nonce,
      is_export,
    },
    {
      withCredentials: true,
    },
  );
  const resp = res.data as ExportResponse;
  return resp;
}
