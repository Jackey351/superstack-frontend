export const SOLANA_USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const USDT_MINT = 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB';
export const HYPERLIQUID_USDC_MINT =
  '0xaf88d065e77c8cc2239327c5edb3a432268e5831';
export const HYPERLIQUID_SPOT_USDC_MINT = '0x6d1e7cde53ba9467b783cb7c530ce054';
export const ARBITRUM_HYPERCORE_BRIDGE =
  '0x2df1c51e09aecf9cacb7bc98cb1742757f163df7';

export const isHyperliquidUSDC = (address: string) => {
  return (
    address === HYPERLIQUID_USDC_MINT || address === HYPERLIQUID_SPOT_USDC_MINT
  );
};

export const isPerpsUSDC = (address: string) => {
  return address === HYPERLIQUID_USDC_MINT;
};

export const isSpotUSDC = (address: string) => {
  return address === HYPERLIQUID_SPOT_USDC_MINT;
};

export const isSolanaUSDC = (address: string) => {
  return address === SOLANA_USDC_MINT;
};

export const HYPE_MINT = '0x5555555555555555555555555555555555555555';
export const SOLANA_MINT = 'So11111111111111111111111111111111111111112';
export const SOL_DECIMALS = 9;
export const USD_DECIMALS = 6;
export const HYPE_DECIMALS = 9;
export const HYPERLIQUID_K4_ACCOUNT =
  '0x76B07F9f1b3ff60fAce4fD62BbCB550c736556b5';
export const TRADING_VIEW_SPOT_SETTINGS_KEY = 'tvss';
export const TRADING_VIEW_PERPS_METADATA_KEY = 'tvpms';
export const TRADING_VIEW_PERPS_SETTINGS_KEY = 'tvpss';
export const BRIDGE_SLIPPAGE = 0.05;
export const BRIDGE_ADDRESS_MAP = {
  solana: '7hmzrZUMLCHzRsYdRwVg2BgLiJ5zZxSKE7oUtSS7NLgM',
  ethereum: '0xb93a304e218a02f55189edfa4c54f8d1ee12aaa0',
};
export const IS_LOCAL_ENV = process.env.NEXT_PUBLIC_SITE_ENV === 'local';
export const IS_SIT_ENV = process.env.NEXT_PUBLIC_SITE_ENV === 'sit';
export const IS_UAT_ENV = process.env.NEXT_PUBLIC_SITE_ENV === 'uat';
export const IS_PROD_ENV = process.env.NEXT_PUBLIC_SITE_ENV === 'prod';
export const IS_PROD_UAT_ENV = IS_UAT_ENV || IS_PROD_ENV;
export const IS_HYPERBEAT_ENABLED = false;
export const DEFAULT_MAX_SLIPPAGE = '1';
export const PERPS_MIN_ORDER_SIZE_IN_USD = 10;
export const HYPERLIQUID_BUILDER_FEE_MULTIPLIER = 0.25;
export const HYPERLIQUID_MAX_BUILDER_FEE = '0.1%';

export const LAST_BRIDGE_TX_ID = 'last_bridge_tx_id';

export const CURRENT_ORIGIN_URL = {
  'https://api.superstack.xyz': 'https://superstack.xyz',
  'https://api.test.superstack.xyz': 'https://test.superstack.xyz',
  'https://api.uat.superstack.xyz': 'https://uat.superstack.xyz',
}[process.env.NEXT_PUBLIC_API_BASE_URL || ''];

export const SOL_BALANCE_THRESHOLD_FOR_BRIDGE_WHEN_BUY_SPOT_USING_USDC = 0.005;
export const USDC_AMOUNT_FOR_BRIDGE_WHEN_BUY_SPOT_USING_USDC = '1';

export const isHyperliquidTestnet = () => {
  try {
    if (!window) {
      return false;
    }
    let useHyperliquidTestnet: boolean | undefined = undefined;
    try {
      useHyperliquidTestnet =
        localStorage.getItem('useHyperliquidTestnet') === 'true';
    } catch {
      useHyperliquidTestnet = undefined;
    }
    if (IS_PROD_ENV) {
      useHyperliquidTestnet = undefined;
    }

    return (
      useHyperliquidTestnet ??
      process.env.NEXT_PUBLIC_HYPERLIQUID_NETWORK === 'testnet'
    );
  } catch {
    return false;
  }
};
export const getBaseUrl = () => {
  let walletServiceBaseUrl = process.env.NEXT_PUBLIC_WALLET_BASE_URL;
  let crossMarginServiceBaseUrl =
    process.env.NEXT_PUBLIC_CROSS_MARGIN_SERVICE_BASE_URL;
  try {
    if (!window) {
      return {
        walletServiceBaseUrl,
        crossMarginServiceBaseUrl,
      };
    }

    let isCMTest = false;
    try {
      isCMTest = localStorage.getItem('cmtest') === '1';
    } catch {
      isCMTest = false;
    }

    if (isCMTest) {
      walletServiceBaseUrl = 'https://wallet.test.superstack.xyz';
      crossMarginServiceBaseUrl = 'https://cross-margin.test.superstack.xyz';
    }

    return {
      walletServiceBaseUrl,
      crossMarginServiceBaseUrl,
    };
  } catch {
    return {
      walletServiceBaseUrl,
      crossMarginServiceBaseUrl,
    };
  }
};

export const MIN_BRIDGE_AMOUNT = Number(
  process.env.NEXT_PUBLIC_MIN_BRIDGE_AMOUNT || '1',
);

export const appInsightsConnectionString =
  process.env.NEXT_PUBLIC_AZURE_APPLICATION_INSIGHTS_CONNECTION_STRING ||
  'InstrumentationKey=0b898de1-d0e4-469f-9966-9fcb2d080714;IngestionEndpoint=https://japaneast-1.in.applicationinsights.azure.com/;LiveEndpoint=https://japaneast.livediagnostics.monitor.azure.com/;ApplicationId=e10446cc-a0e5-4147-b008-4394a98f9e1f';

export const appInsightsRoleName =
  process.env.NEXT_PUBLIC_AZURE_APPLICATION_INSIGHTS_ROLE_NAME ||
  'superstack-frontend';

// =============================================================================
// IP BLOCKING CONFIGURATION
// =============================================================================
export const appId = process.env.NEXT_PUBLIC_APP_ID;

export const ipInfoApiBaseUrl = process.env.IP_INFO_API_BASE_URL;
export const ipInfoApiKey = process.env.IP_INFO_API_KEY;
export const ipBlockerGeoConfig = (process.env.IP_BLOCKER_GEO_CONFIG || '')
  .split('|')
  .filter(Boolean);
export const ipBlockerVpnConfig = (process.env.IP_BLOCKER_VPN_CONFIG || '')
  .split('|')
  .filter(Boolean);
export const ipBlockerWhitelist = (process.env.IP_BLOCKER_WHITELIST || '')
  .split(',')
  .filter(Boolean);
export const allowDisableBlocking = Boolean(
  process.env.NEXT_PUBLIC_ALLOW_DISABLE_BLOCKING,
);

// =============================================================================
// MAINTENANCE MODE CONFIGURATION
// =============================================================================
export const maintenanceUntil = process.env.NEXT_PUBLIC_MAINTENANCE_UNTIL
  ? Number(process.env.NEXT_PUBLIC_MAINTENANCE_UNTIL)
  : undefined;

export const IP_TOKEN_NAME = 'superstack-ip-token';

export const HLP_VAULT_ADDRESS = isHyperliquidTestnet()
  ? '0xa15099a30bbf2e68942d6f4c43d70d04faeab0a0'
  : '0xdfc24b077bc1425ad1dea75bcb6f8158e10df303';

export const HYPERLIQUID_EXTRA_DEX_MAP: Record<
  string,
  { name: string; index: number }
> = (() => {
  const map = {
    hyperliquid: {
      name: '',
      index: 0,
    },
    xyz: {
      name: isHyperliquidTestnet() ? 'z' : 'xyz',
      index: isHyperliquidTestnet() ? 41 : 1,
    },
    Ventuals: {
      name: isHyperliquidTestnet() ? 'venone' : 'vntl',
      index: isHyperliquidTestnet() ? 16 : 3,
    },
    felix: {
      name: isHyperliquidTestnet() ? 'flxn' : 'flx',
      index: isHyperliquidTestnet() ? 78 : 2,
    },
    Hyena: {
      name: isHyperliquidTestnet() ? 'hyna' : 'hyna',
      index: isHyperliquidTestnet() ? 118 : 4,
    },
    'Markets by Kinetiq': {
      name: isHyperliquidTestnet() ? 'km' : 'km',
      index: isHyperliquidTestnet() ? -1 : 5,
    },
    ABCDEx: {
      name: isHyperliquidTestnet() ? 'abcd' : 'abcd',
      index: isHyperliquidTestnet() ? -1 : 6,
    },
    dreamcash: {
      name: isHyperliquidTestnet() ? 'cash' : 'cash',
      index: isHyperliquidTestnet() ? -1 : 5,
    },
  };
  return Object.fromEntries(
    Object.entries(map).filter(([_, value]) => value.index !== -1),
  );
})();

export const HYPERLIQUID_NO_FEE_USER_ID_LIST = [
  'fb6676f2-46aa-4347-80f7-0a8e81fcc81f',
  '08848376-a32a-4afb-96f7-5fea286c3242',
];

export const HYPERLIQUID_SPOT_USDC_SYSTEM_ADDRESS = isHyperliquidTestnet()
  ? 'USDC:0xeb62eee3685fc4c43992febcd9e75443'
  : 'USDC:0x6d1e7cde53ba9467b783cb7c530ce054';
