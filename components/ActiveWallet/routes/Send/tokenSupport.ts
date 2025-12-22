import {
  AccountToken,
  AccountTokenChain,
} from '../../context/useAccountTokenList';
import { ChainType } from '@/components/DepositModal/store';
import {
  WithdrawToType,
  NetworkType,
} from '@/components/WithdrawToModal/store';
import { isHyperliquidUSDC, isSolanaUSDC } from '@/constants';

const NETWORK_CHAIN_MAP: Record<
  NetworkType,
  Array<AccountTokenChain | ChainType>
> = {
  [NetworkType.BITCOIN]: [ChainType.BITCOIN],
  [NetworkType.SOLANA]: [ChainType.SOLANA],
  [NetworkType.HYPERLIQUID]: [ChainType.HYPERCORE, ChainType.HYPERCORE_SPOT],
  [NetworkType.HYPEREVM]: [ChainType.HYPEREVM],
  [NetworkType.ETHEREUM]: [ChainType.ETHEREUM, ChainType.HYPEREVM],
  [NetworkType.ARBITRUM]: [ChainType.ARBITRUM],
  [NetworkType.BASE]: [ChainType.BASE],
  [NetworkType.BSC]: [ChainType.BSC],
};

// const hasUnitPrefix = (value?: string) =>
//   value?.toLowerCase().startsWith('unit ') ?? false;

// const isUnitSupportedToken = (token: AccountToken) => {
//   const symbol = token.symbol ?? '';
//   const displaySymbol = token.displaySymbol ?? '';

//   if (hasUnitPrefix(token.universeName) || hasUnitPrefix(token.name)) {
//     return true;
//   }

//   return symbol.startsWith('U') && !!displaySymbol && displaySymbol !== symbol;
// };
const allSupportedTokenSymbols = [
  'USDC',
  'USOL',
  'UUUSPX',
  'UBONK',
  'UPUMP',
  'UFART',
  'UETH',
  'UBTC',
];

export const getUnitTokenAssetId = (symbol: string) => {
  return {
    USOL: 'sol',
    UUUSPX: 'spxs',
    UBONK: 'bonk',
    UPUMP: 'pump',
    UFART: 'fart',
    UETH: 'eth',
    UBTC: 'btc',
  }[symbol ?? ''];
};

export const unitSupportedTokenSymbols = [
  'USOL',
  'UUUSPX',
  'UBONK',
  'UPUMP',
  'UFART',
  'UETH',
  'UBTC',
];

const getSupportedTokensByNetwork = (networkType: NetworkType) => {
  switch (networkType) {
    case NetworkType.BITCOIN:
      return ['UBTC'];
    case NetworkType.SOLANA:
      return ['USDC', 'USOL', 'UUUSPX', 'UBONK', 'UPUMP', 'UFART'];
    case NetworkType.HYPERLIQUID:
      return ['USDC'];
    case NetworkType.HYPEREVM:
      return [
        'USDT0',
        'HPENGU',
        'BONK',
        'FART',
        'PUMP',
        'SPX6900',
        'JEFF',
        'PURR',
        'USDC',
        'HYPE',
      ];
    case NetworkType.ETHEREUM:
      return ['USDC', 'UETH'];
    case NetworkType.ARBITRUM:
      return ['USDC'];
    case NetworkType.BASE:
      return ['USDC'];
    case NetworkType.BSC:
      return ['USDC'];
    default:
      return [];
  }
};

export const getSupportedTokens = (
  tokenList: AccountToken[],
  cryptoTokenList: AccountToken[] = [],
  networkType: NetworkType,
  withdrawToType: WithdrawToType,
): (AccountToken & { available: boolean })[] => {
  const isFiatLike =
    withdrawToType === WithdrawToType.FIAT ||
    withdrawToType === WithdrawToType.COINBASE;

  if (isFiatLike) {
    return tokenList
      .filter((token) => {
        if (token.amount === '0') {
          return false;
        }
        return (
          isHyperliquidUSDC(token.address) ||
          (withdrawToType === WithdrawToType.FIAT &&
            isSolanaUSDC(token.address)) ||
          token.isLighterPerpsUSDC
        );
      })
      .map((token) => {
        return {
          ...token,
          available: true,
        };
      })
      .toSorted((a, b) => {
        if (a.available !== b.available) {
          return a.available ? -1 : 1;
        }
        return Number(b.amountUSD) - Number(a.amountUSD);
      });
  }

  const supportedTokens = getSupportedTokensByNetwork(networkType);
  const processedCryptoTokenList = cryptoTokenList
    ?.filter((token) => token.symbol !== 'SOL')
    .map((token) => ({
      ...token,
      available:
        networkType === NetworkType.HYPERLIQUID ||
        supportedTokens.includes(token.symbol),
    }));
  const processedTokenList = tokenList
    .filter((token) => {
      if (token.amount === '0') {
        return false;
      }
      return allSupportedTokenSymbols.includes(token.symbol);
    })
    .map((token) => {
      return {
        ...token,
        available: token.isLighterPerpsUSDC
          ? networkType === NetworkType.ARBITRUM
          : // || networkType === NetworkType.ETHEREUM
            supportedTokens.includes(token.symbol),
      };
    })
    .toSorted((a, b) => {
      if (a.available !== b.available) {
        return a.available ? -1 : 1;
      }
      return Number(b.amountUSD) - Number(a.amountUSD);
    })
    .filter(
      (token) =>
        token.id === 'hyper-perps-usdc' ||
        token.id === 'hyper-spot-usdc' ||
        token.id === 'lighter-perps-usdc',
      // ||token.id === 'solana-usdc',
    );
  return [...processedTokenList, ...processedCryptoTokenList];
};

export { NETWORK_CHAIN_MAP };
