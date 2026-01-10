import { request } from '@/lib/request';
import { getBaseUrl } from '@/constants';
// ============================================================================
// Common Types
// ============================================================================

export interface ApiError {
  error: string;
  message: string;
}

// ============================================================================
// Health Check Types
// ============================================================================

export interface HealthCheckResponse {
  status: 'healthy' | string;
  service: string;
  timestamp: number;
}

export interface StatusResponse {
  status: 'running' | string;
  metrics_port: number;
  http_port: number;
  version: string;
  components: {
    metrics_server: string;
    http_server: string;
  };
}

// ============================================================================
// General Info Types
// ============================================================================

export interface AssetInfo {
  symbol: string;
  name: string;
  decimals: number;
  collateral_factor: number;
  liquidation_factor: number;
  max_collateral_amount: string;
  min_collateral_amount: string;
}

export interface GeneralInfoResponse {
  interest_rate_hourly: number;
  interest_rate_annual: number;
  assets: Record<string, AssetInfo>;
}

// ============================================================================
// Exchange Types
// ============================================================================

export interface ExchangeRequest {
  action: unknown;
  expires_after?: number;
  is_mainnet?: boolean;
  wallet_address: string;
}

export interface ExchangeResponse {
  payload: unknown;
}

// ============================================================================
// Loan Quote Types
// ============================================================================

export interface QuestBorrowQuoteRequest {
  address: string;
}

export interface CollateralAssetInfo {
  amount: string;
}

export interface QuestBorrowQuoteResponse {
  collateral_asset_infos: Record<string, CollateralAssetInfo>;
  total_collateral_value: number;
  borrowed_asset: string;
  min_borrowable_amount: string;
  max_borrowable_amount: string;
  created_at: number;
  expires_at: number;
}

// ============================================================================
// Do Loan Types
// ============================================================================

export interface DoLoanRequest {
  user_id: string;
  address: string;
  intent_borrow_asset: string;
  intent_borrow_value: string;
  destination: 'spot' | 'perps';
}

export interface DoLoanResponse {
  account_id: string;
  borrowed_amount: string;
  borrowed_asset: string;
  current_ltv: number;
  collateral_value: number;
}

// ============================================================================
// Redeem Quote Types
// ============================================================================

export interface QuestRepayQuoteRequest {
  address: string;
}

export interface QuestRepayQuoteResponse {
  status: 'success' | 'error';
  message?: string;
  redeem_amount?: number;
  borrowed_usdc?: number;
  accumulated_interest?: number;
}

// ============================================================================
// Repay Types
// ============================================================================

export interface DoRepayRequest {
  user_id: string;
  address: string;
  usdc_to_repay: number;
}

export interface DoRepayResponse {
  status: 'success' | 'error';
  message: string;
}

// ============================================================================
// Subaccount Types
// ============================================================================

export interface CreateSubaccountRequest {
  wallet_address: string;
  name: string;
  is_mainnet?: boolean;
}

export interface Subaccount {
  sub_account_user: string;
  name: string;
  created_at: number;
}

export interface CreateSubaccountResponse {
  subaccount: Subaccount;
  account_value?: number;
}

export interface ListSubaccountsResponse {
  subaccounts: Subaccount[];
}

export interface RefreshSubaccountsRequest {
  wallet_address: string;
}

export interface RefreshSubaccountsResponse {
  subaccounts: Subaccount[];
}

// ============================================================================
// Account Types
// ============================================================================

export interface Account {
  account_id: string;
  created_at: string;
  updated_at: string;
  account_status: 'active' | 'liquidating' | string;
  do_liquidation_flag: boolean;
  is_bankrupt: boolean;
  borrowed_usdc: string;
  accumulated_interest: string;
  interest_rate: number;
  balances: Record<string, { asset_id: string; amount: string }>;
  positions: Record<string, unknown>;
  open_orders: Record<string, unknown>;
  total_collateral_value: number;
  liquidation_strength: number;
  liquidation_threshold: number;
  margin_call_threshold: number;
  last_interest_rate_update: number;
  liquidation_info: unknown | null;
  usdc_to_repay: string | null;
  available_to_borrow: number;
  outstanding_borrow: number;
  margin_level: number;
  interest_paid: number;
}

export interface GetAccountByIdsRequest {
  account_ids: string[];
}

export interface GetAccountByIdsResponse {
  success: boolean;
  accounts: Account[];
  not_found_ids: string[];
  total_requested: number;
  total_found: number;
}

export interface GetAccountsResponse {
  success: boolean;
  count: number;
  accounts: Account[];
}

// ============================================================================
// Assets Types
// ============================================================================

export interface GetAssetsByIdsResponse {
  success: boolean;
  assets: {
    account_id: string;
    usdc_spot_value: number;
    usdc_perp_value: number;
    non_usdc_collateral_value: number;
    total_collateral_value: number;
    collaterals: {
      symbol: string;
      balance: number;
      price: number;
      value: number;
      available_to_withdraw: number;
    }[];
  }[];
  not_found_ids: string[];
  total_requested: number;
  total_found: number;
}

// ============================================================================
// History Types
// ============================================================================

export interface OperationHistoryResponse {
  status: 'success' | 'error';
  count: number;
  data: {
    id: number;
    address: string;
    event_type: string;
    symbol: string;
    amount: string;
    created_at: number;
  }[];
}

export interface InterestHistoryResponse {
  status: 'success' | 'error';
  count: number;
  data: {
    address: string;
    amount: string;
    created_at: number;
    id: number;
    symbol: string;
    updated_at: number;
  }[];
}

// ============================================================================
// Internal/Debug Types
// ============================================================================

export interface AddMockPositionRequest {
  user_id: string;
  position_id: string;
  borrowed_asset: string;
  borrowed_amount: number;
  collateral_assets: Record<string, number>;
}

export interface AddMockPositionResponse {
  status: 'success' | 'error';
  message: string;
  data?: {
    position_id: string;
    user_id: string;
    current_collateral_value: number;
    borrowed_value: number;
    initial_margin_ratio: number;
    liquidation_threshold: number;
  };
}

export interface MockPriceRequest {
  symbol: string;
  price: number;
}

export interface MockPriceResponse {
  status: 'success' | 'error';
  message: string;
  symbol?: string;
  price?: number;
  error?: string;
}

export interface ClearMockPriceRequest {
  symbol: string;
}

export interface ClearMockPriceResponse {
  status: 'success';
  message: string;
  symbol: string;
}

export interface ClearAllMockPricesResponse {
  status: 'success';
  message: string;
}

export interface MockDepthRequest {
  symbol: string;
  ask_price: number[];
  ask_volume: number[];
  bid_price: number[];
  bid_volume: number[];
}

export interface MockDepthResponse {
  status: 'success' | 'error';
  message: string;
}

export interface ClearMockDepthRequest {
  symbol: string;
}

export interface ClearMockDepthResponse {
  status: 'success';
  message: string;
}

export interface ClearAllMockDepthsResponse {
  status: 'success';
  message: string;
}

// ============================================================================
// API Functions - Health Check
// ============================================================================

const { crossMarginServiceBaseUrl: baseURL } = getBaseUrl();

export function ping() {
  return request.get<string>(`${baseURL}/api/v1/ping`, {
    rawResponse: true,
  });
}

export function healthCheck() {
  return request.get<HealthCheckResponse>(`${baseURL}/api/v1/hc`, {
    rawResponse: true,
  });
}

export function getStatus() {
  return request.get<StatusResponse>(`${baseURL}/api/v1/status`, {
    rawResponse: true,
  });
}

// ============================================================================
// API Functions - General Info
// ============================================================================

export function getGeneralInfo() {
  return request.get<GeneralInfoResponse>(`${baseURL}/api/v1/general_info`, {
    rawResponse: true,
  });
}

// ============================================================================
// API Functions - Exchange
// ============================================================================

export function postExchange(data: ExchangeRequest) {
  return request.post<ExchangeResponse>(`${baseURL}/api/v1/exchange`, {
    data,
    rawResponse: true,
  });
}

// ============================================================================
// API Functions - Borrowing
// ============================================================================

export function questBorrowQuote(data: QuestBorrowQuoteRequest) {
  return request.post<QuestBorrowQuoteResponse>(
    `${baseURL}/api/v1/loan_quote`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function doLoan(data: DoLoanRequest) {
  return request.post<DoLoanResponse>(`${baseURL}/api/v1/do_loan`, {
    data,
    rawResponse: true,
  });
}

export function questRepayQuote(data: QuestRepayQuoteRequest) {
  return request.post<QuestRepayQuoteResponse>(
    `${baseURL}/api/v1/repay_quote`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function doRepay(data: DoRepayRequest) {
  return request.post<DoRepayResponse>(`${baseURL}/api/v1/do_repay`, {
    data,
    rawResponse: true,
  });
}

// ============================================================================
// API Functions - Subaccounts
// ============================================================================

export function createSubaccount(data: CreateSubaccountRequest) {
  return request.post<CreateSubaccountResponse>(
    `${baseURL}/api/v1/subaccounts/create`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function listSubaccounts(walletAddress: string) {
  return request.get<ListSubaccountsResponse>(`${baseURL}/api/v1/subaccounts`, {
    params: { walletAddress },
    rawResponse: true,
  });
}

export function refreshSubaccounts(data: RefreshSubaccountsRequest) {
  return request.post<RefreshSubaccountsResponse>(
    `${baseURL}/api/v1/internal/subaccounts/refresh`,
    {
      data,
      rawResponse: true,
    },
  );
}

// ============================================================================
// API Functions - Account Query
// ============================================================================

export function getAccountByIds(data: GetAccountByIdsRequest) {
  return request.post<GetAccountByIdsResponse>(
    `${baseURL}/api/v1/get_account_by_ids`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function getAccounts() {
  return request.post<GetAccountsResponse>(`${baseURL}/api/v1/get_accounts`, {
    rawResponse: true,
  });
}

export function getAssetsByIds(data: { account_ids: string[] }) {
  return request.post<GetAssetsByIdsResponse>(
    `${baseURL}/api/v1/get_assets_by_ids`,
    {
      data,
      rawResponse: true,
    },
  );
}

// ============================================================================
// API Functions - History
// ============================================================================

export function getOperationHistory(data: {
  address: string;
  limit?: number;
  offset?: number;
}) {
  return request.post<OperationHistoryResponse>(
    `${baseURL}/api/v1/operation_history`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function getInterestHistory(data: {
  address: string;
  limit?: number;
  offset?: number;
}) {
  return request.post<InterestHistoryResponse>(
    `${baseURL}/api/v1/interest_history`,
    {
      data,
      rawResponse: true,
    },
  );
}

// ============================================================================
// API Functions - Internal/Debug (Mock Data)
// ============================================================================

export function addMockPosition(data: AddMockPositionRequest) {
  return request.post<AddMockPositionResponse>(
    `${baseURL}/api/v1/internal/add_mock_position`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function mockPrice(data: MockPriceRequest) {
  return request.post<MockPriceResponse>(
    `${baseURL}/api/v1/internal/mock_md_price`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function clearMockPrice(data: ClearMockPriceRequest) {
  return request.post<ClearMockPriceResponse>(
    `${baseURL}/api/v1/internal/clear_mock_md_price`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function clearAllMockPrices() {
  return request.post<ClearAllMockPricesResponse>(
    `${baseURL}/api/v1/internal/clear_all_mock_md_prices`,
    {
      rawResponse: true,
    },
  );
}

export function mockDepth(data: MockDepthRequest) {
  return request.post<MockDepthResponse>(
    `${baseURL}/api/v1/internal/mock_md_depth`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function clearMockDepth(data: ClearMockDepthRequest) {
  return request.post<ClearMockDepthResponse>(
    `${baseURL}/api/v1/internal/clear_mock_md_depth`,
    {
      data,
      rawResponse: true,
    },
  );
}

export function clearAllMockDepths() {
  return request.post<ClearAllMockDepthsResponse>(
    `${baseURL}/api/v1/internal/clear_all_mock_md_depths`,
    {
      rawResponse: true,
    },
  );
}

export function requestSwtichAccountMode(data: {
  mode: 'basic' | 'advanced' | 'unified';
  mainAddress: string;
  subaccountAddress?: string;
  userId: string;
}) {
  return request.post<{
    address: string;
    mode: 'basic' | 'advanced' | 'unified';
    mainAddress: string;
  }>(`${baseURL}/api/v1/account_mode`, {
    data,
    rawResponse: true,
  });
}

export function requestSignAndSendCrossMarginHyperliquidTransaction(
  params: unknown,
) {
  return request.post<
    | {
        status: 'err';
        response: string;
      }
    | {
        status: 'ok';
        response: {
          type: string;
          data: {
            statuses: unknown[];
            status?: { error: string };
          };
        };
      }
  >(`${baseURL}/api/v1/exchange`, {
    data: params,
    rawResponse: true,
  });
}
