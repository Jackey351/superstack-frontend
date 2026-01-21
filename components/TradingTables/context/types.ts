export enum TradingTablesTabs {
  Trades = 'Trades',
  Holders = 'Holders',
  Positions = 'Positions',
  Balance = 'Balance',
  OpenOrders = 'Open Orders',
  TradeHistory = 'Trade History',
  OrderHistory = 'Order History',
  TopTraders = 'Top Traders',
  TWAP = 'TWAP',
  FundingHistory = 'Funding History',
  Activity = 'Deposits / Withdrawals',
  VaultDepositors = 'Depositors',
  VaultHistory = 'Vault History',
  VaultPositions = 'Vault Positions',
  PositionHistory = 'Position History',
  // credit
  ClosedOrders = 'Closed Orders',
  // credit v2
  Collateral = 'Collateral',
  InterestHistory = 'Interest History',
}

export enum ActiveTwapType {
  Active = 'Active',
  History = 'History',
  FillHistory = 'Fill History',
}

export enum PerpsTradingTablesSource {
  TradingPage = 'TradingPage',
  SpotTradingPage = 'SpotTradingPage',
  VaultDetail = 'VaultDetail',
  Portfolio = 'Portfolio',
}
export interface TradingTablesColumn {
  header: React.ReactNode | (() => React.ReactNode);
  headerClassName?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cell: (row: any) => React.ReactNode;
  getRawHeader?: () => string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getRawData?: (row: any) => string | number | undefined;
}

export interface ITradingTablesContext {
  tradable: boolean;
  walletAddress: `0x${string}` | undefined;
  source: PerpsTradingTablesSource | undefined;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
  activeTwapType: ActiveTwapType;
  setActiveTwapType: (type: ActiveTwapType) => void;
  onMouseLeave: () => void;
  onMouseEnter: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onRowClick?: (row: any) => void;
  columns: TradingTablesColumn[];
  data: unknown[];
  loading: boolean;
  error: string | Error | null;
  isPaused: boolean;
  positionsCount: number;
  openOrdersCount: number;
  twapCount: number;
  selectedRowIds: string[];
  setSelectedRowIds: (ids: string[]) => void;
  totalCount?: number;
}

export const defaultTradingTablesContext: ITradingTablesContext = {
  tradable: true,
  walletAddress: undefined,
  source: PerpsTradingTablesSource.TradingPage,
  activeTab: TradingTablesTabs.Trades,
  setActiveTab: () => {},
  activeTwapType: ActiveTwapType.Active,
  setActiveTwapType: () => {},
  onMouseLeave: () => {},
  onMouseEnter: () => {},
  columns: [],
  data: [],
  loading: false,
  error: null,
  isPaused: false,
  positionsCount: 0,
  openOrdersCount: 0,
  twapCount: 0,
  selectedRowIds: [],
  setSelectedRowIds: () => {},
  totalCount: 0,
};
