import { Network } from '@/api/perps';
import {
  Connection,
  RpcResponseAndContext,
  SignatureResult,
} from '@solana/web3.js';
import { clsx, type ClassValue } from 'clsx';
import { trim } from 'lodash-es';
import numbro from 'numbro';
import { twMerge } from 'tailwind-merge';
import { z } from 'zod';
import bs58 from 'bs58';
import { AxiosError } from 'axios';
import { isAddress as isSolanaAddress } from '@solana/kit';
import { isAddress as isEVMAddress } from 'viem';
import { TimeRange } from '@/app/portfolio/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const zeroHundredStringSchema = z.string().refine((val) => {
  const num = parseFloat(val);
  return !isNaN(num) && num >= 0 && num <= 100;
});
export const positiveStringSchema = z.string().refine((val) => {
  const num = parseFloat(val);
  return !isNaN(num) && num > 0;
});

export const formatTimeElapsed = (timestamp: number) => {
  const now = new Date();
  const then = new Date(timestamp);
  const diff = now.getTime() - then.getTime();
  const diffSeconds = Math.floor(diff / 1000);
  const diffMinutes = Math.floor(diff / (1000 * 60));
  const diffHours = Math.floor(diff / (1000 * 60 * 60));
  const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
  const diffMonths = Math.floor(diff / (1000 * 60 * 60 * 24 * 30));
  const diffYears = Math.floor(diff / (1000 * 60 * 60 * 24 * 365));
  if (diffYears > 0) {
    return `${diffYears}y`;
  }
  if (diffMonths > 0) {
    return `${diffMonths}m`;
  }
  if (diffDays > 0) {
    return `${diffDays}d`;
  }
  if (diffHours > 0) {
    return `${diffHours}h`;
  }
  if (diffMinutes > 0) {
    return `${diffMinutes}m`;
  }
  return `${diffSeconds}s`;
};

export const formatMoneyAmount = (num: number) => {
  if (num >= 1000000) {
    return `$${(num / 1000000).toFixed(0)}M`;
  }
  if (num >= 1000) {
    return `$${(num / 1000).toFixed(0)}K`;
  }
  return `$${num.toFixed(0)}`;
};

export const confirmTransaction = async (txSig: string, timeout = 60000) => {
  const connection = new Connection(
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL || '',
  );
  const latestBlockHash = await connection.getLatestBlockhash();
  return Promise.race<RpcResponseAndContext<SignatureResult> | 'timeout'>([
    connection.confirmTransaction(
      {
        signature: txSig,
        blockhash: latestBlockHash.blockhash,
        lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
      },
      'confirmed',
    ),
    new Promise((resolve) => setTimeout(() => resolve('timeout'), timeout)),
  ]);
};

export const formatAddress = (
  address?: string,
  prefix = 6,
  suffix = 5,
  display0x = true,
) => {
  if (!address) {
    return address;
  }
  if (!display0x) {
    address = address.replace('0x', '');
  }
  return address.slice(0, prefix) + '...' + address.slice(-suffix);
};

export const getPath = <T = unknown, D = undefined>(
  obj: unknown,
  path: string | string[],
  defaultValue?: D,
): T | D => {
  if (obj == null) return defaultValue as D;

  const keys = Array.isArray(path)
    ? path
    : path
        .replace(/\[(\d+)\]/g, '.$1') // turn [0] into .0
        .split('.')
        .filter(Boolean);

  let result: unknown = obj;
  for (const key of keys) {
    if (result == null || typeof result !== 'object') return defaultValue as D;
    result = (result as Record<string, unknown>)[key];
  }

  return (result === undefined ? defaultValue : result) as T | D;
};

export const applyRangeFilter = (
  value: number,
  range: { min?: string; max?: string },
): boolean => {
  let result = true;

  if (range.min && trim(range.min) !== '') {
    result = result && value >= Number(trim(range.min));
  }

  if (range.max && trim(range.max) !== '') {
    result = result && value <= Number(trim(range.max));
  }

  return result;
};

export const getExternalAddressLink = (
  network?: Network,
  address?: string,
): string | undefined => {
  switch (network) {
    case Network.Hyperliquid:
      return `https://app.hyperliquid.xyz/explorer/address/${address}`;

    case Network.Algorand:
      return `https://explorer.perawallet.app/asset/${address}`;

    case Network.Aptos:
      return `https://explorer.aptoslabs.com/coin/${address}?network=mainnet`;

    case Network.Arbitrum:
      return `https://arbiscan.io/token/${address}`;

    case Network.Avalanche:
      return `https://snowtrace.io/address/${address}`;

    case Network.Base:
      return `https://basescan.org/address/${address}`;

    case Network.Bitcoin:
      return address ===
        'b61b0172d95e266c18aea0c624db987e971a5d6d4ebc2aaed85da4642d635735i0'
        ? 'https://uniscan.cc/brc20/ordi'
        : undefined;

    case Network.BNB:
      return `https://bscscan.com/address/${address}`;

    case Network.Ethereum:
      return `https://etherscan.io/address/${address}`;

    case Network.Optimism:
      return `https://optimistic.etherscan.io/address/${address}`;

    case Network.Osmosis:
      return `https://www.mintscan.io/${name}`;

    case Network.Scroll:
      return `https://scrollscan.com/address/${address}`;

    case Network.Solana:
      return `https://solscan.io/token/${address}`;

    case Network.Sui:
      return `https://suiscan.xyz/mainnet/coin/${address}`;

    case Network.Toncoin:
      return `https://tonscan.org/jetton/${address}`;

    case Network.ZKsync:
      return `https://explorer.zksync.io/token/${address}`;

    default:
      return;
  }
};

const million = Math.pow(10, 6);

export const formatNumber = (
  num?: number | string,
  _format?: numbro.Format & { maxM?: boolean },
) => {
  if (num === undefined || num === null) return num;
  // eslint-disable-next-line prefer-const
  let { maxM, ...format } = _format ?? {};
  if (
    (format as numbro.Format).average &&
    maxM &&
    Math.abs(Number(num)) >= million
  ) {
    (format as numbro.Format) = {
      ...(format as numbro.Format),
      forceAverage: 'million',
    };
  }

  return numbro(num).format({
    thousandSeparated: true,
    currencySymbol: '$',
    currencyPosition: 'prefix',
    spaceSeparated: false,
    ...format,
  });
};

export const isValidNumber = (val: unknown): val is number => {
  return typeof val === 'number' && !Number.isNaN(val) && Number.isFinite(val);
};

export const isValidSolanaTxSig = (sig: string) => {
  try {
    const buf = bs58.decode(sig);
    return buf.length === 64;
  } catch {
    return false;
  }
};

export const isValidEvmTxHash = (hash: string) => {
  return /^(0x)?[a-fA-F0-9]{64}$/.test(hash);
};

export const formatBridgeErrorMessage = (error: unknown) => {
  let errorMessage = '';
  if (error instanceof AxiosError) {
    if (error.response && error.response.data && error.response.data.error) {
      errorMessage = error.response?.data.error ?? '';
    } else {
      errorMessage = error.message;
    }
  } else if (error instanceof Error) {
    errorMessage = error.message;
  } else {
    errorMessage = String(error);
  }
  errorMessage =
    errorMessage.length > 300
      ? errorMessage.slice(0, 300) + '...'
      : errorMessage;
  return errorMessage;
};

export const formatTokenAddressOrSymbol = (
  addressOrSymbol?: string,
  prefix = 2,
  suffix = 2,
) => {
  if (
    addressOrSymbol &&
    (isSolanaAddress(addressOrSymbol) || isEVMAddress(addressOrSymbol))
  ) {
    return formatAddress(addressOrSymbol, prefix, suffix);
  }
  return addressOrSymbol;
};

export function parseErrorMessage<T>(errorMessage: string): {
  prefix: string;
  details: T | null;
} {
  const idx = errorMessage.indexOf('{');
  if (idx === -1) {
    return { prefix: errorMessage, details: null };
  }
  const prefix = errorMessage.slice(0, idx).trim();
  const jsonPart = errorMessage.slice(idx);

  try {
    const details = JSON.parse(jsonPart) as T;
    return { prefix, details };
  } catch {
    return { prefix, details: null };
  }
}

export function desensitize(str?: string): string | undefined {
  if (!str) return str;
  const len = str.length;
  if (len <= 4) return str;
  return `${'*'.repeat(len - 4)}${str.slice(-4)}`;
}

export function desensitize2(last_4?: string, number = 4): string | undefined {
  if (!last_4) return last_4;
  return `${'*'.repeat(number)}${last_4}`;
}

export function formatUnderlinedString(str?: string): string | undefined {
  if (!str) return str;
  return str
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function truthy<T>(
  value: T,
): value is Exclude<T, false | null | undefined | 0 | ''> {
  return Boolean(value);
}

export function removeUnitPrefix(symbol: string, fullName: string) {
  if (symbol.startsWith('U') && fullName?.startsWith('Unit ')) {
    return [symbol.slice(1), fullName.replace('Unit ', '')];
  }
  return [symbol, fullName];
}

export function convertSymbolToDisplaySymbol(symbol: string) {
  const symbolMap = {
    AAVE0: 'AAVE',
    AVAX0: 'AVAX',
    BZEC: 'ZEC',
    HPENGU: 'PENGU',
    LINK0: 'LINK',
    XMR1: 'XMR',
    DZ: '2Z',
    UDZ: '2Z',
  };

  return symbolMap[symbol as keyof typeof symbolMap] ?? symbol;
}

export function getDisplaySymbolAndName(name: string, fullName: string) {
  try {
    const [displaySymbol, _fullName] = removeUnitPrefix(name, fullName);
    const _displaySymbol = convertSymbolToDisplaySymbol(displaySymbol);
    return [_displaySymbol, _fullName];
  } catch (error) {
    console.error('Error getting display symbol and name', error);
    return [name, fullName];
  }
}

export function futureDaysAsArray(days: number) {
  const now = new Date();
  const future = new Date(now);
  future.setDate(future.getDate() + days);

  const year = future.getFullYear();

  const startOfYear = new Date(year, 0, 1);
  const dayOfYear =
    Math.floor(
      (future.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000),
    ) + 1;

  const hour = future.getHours();
  const minute = future.getMinutes();
  const second = future.getSeconds();

  return [year, dayOfYear, hour, minute, second, 0, 0, 0, 0];
}

export function isProbablyBtcAddress(addr: string): boolean {
  if (!addr) return false;
  const s = addr.trim();

  // bech32: must be all lowercase or all uppercase; character set is restricted; length typically 14-90
  if (/^(bc1|tb1)/i.test(s)) {
    const allLower = s === s.toLowerCase();
    const allUpper = s === s.toUpperCase();
    if (!(allLower || allUpper)) return false; // mixed case returns false
    const lower = s.toLowerCase();
    // bech32 allowed characters (excluding separator "1"), with relaxed length limit
    if (!/^(bc1|tb1)[02-9ac-hj-np-z]{6,87}$/.test(lower)) return false;
    return lower.length >= 14 && lower.length <= 90;
  }

  // Base58: typical length 26-35; excludes 0 O I l
  if (/^[13mn2][1-9A-HJ-NP-Za-km-z]{25,34}$/.test(s)) return true;

  return false;
}

export const calculatePnlPercentage = (pnl: number, currentValue: number) => {
  const netDeposit = currentValue - pnl;
  if (netDeposit <= 0) {
    return Infinity;
  }
  return pnl / (currentValue - pnl);
};

export const isTabletDevice = () => {
  if (typeof navigator === 'undefined') return false;
  return /iPad|Android(?!.*Mobile)|Tablet/.test(navigator.userAgent);
};

export const getStartTimestamp = (timeframe: TimeRange | string) => {
  const result = {
    [TimeRange.H1]: Date.now() - 1000 * 60 * 60,
    [TimeRange.H4]: Date.now() - 1000 * 60 * 60 * 4,
    '24h': Date.now() - 1000 * 60 * 60 * 24,
    [TimeRange.D1]: Date.now() - 1000 * 60 * 60 * 24,
    [TimeRange.D7]: Date.now() - 1000 * 60 * 60 * 24 * 7,
    [TimeRange.M1]: Date.now() - 1000 * 60 * 60 * 24 * 30,
    [TimeRange.Y1]: Date.now() - 1000 * 60 * 60 * 24 * 365,
    [TimeRange.ALL]: Date.now() - 1000 * 60 * 60 * 24 * 365 * 10,
  }[timeframe];

  if (!result) {
    throw new Error(`Invalid timeframe: ${timeframe}`);
  }

  return result;
};

export const hexToRgb = (hex: string) => {
  // Remove possible # prefix
  hex = hex.replace(/^#/, '');

  // If it's a 3-digit hex color (e.g. #09F), expand to 6 digits
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map(function (h) {
        return h + h;
      })
      .join('');
  }

  // Extract RGB values
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  return { r, g, b };
};

export const hexToRgba = (hex: string, alpha: number) => {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const COLLATERAL_SYMBOL_DISPLAY_NAME: Record<string, string> = {
  UBTC: 'BTC',
  UETH: 'ETH',
  USOL: 'SOL',
  USDT: 'USDT0',
};

const COLLATERAL_DISPLAY_NAME_TO_SYMBOL: Record<string, string> = {
  BTC: 'UBTC',
  ETH: 'UETH',
  SOL: 'USOL',
  USDT: 'USDT0',
};

export const getCollateralDisplaySymbol = (symbol: string) => {
  return COLLATERAL_SYMBOL_DISPLAY_NAME[symbol] ?? symbol;
};

export const getCollateralSymbol = (displaySymbol: string) => {
  return COLLATERAL_DISPLAY_NAME_TO_SYMBOL[displaySymbol] ?? displaySymbol;
};

export const formatUSDValue = (
  value: number | bigint | Intl.StringNumericLiteral,
) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    roundingMode: 'trunc',
  }).format(value);
};
