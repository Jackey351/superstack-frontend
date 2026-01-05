import { request } from '@/lib/request';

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

export interface QuestLoanAmountRequest {
  collateral_assets: Record<string, string | number>;
}

export interface CollateralAssetInfo {
  amount: string;
  contribution: number;
}

export interface QuestLoanAmountResponse {
  quote_id: string;
  collateral_asset_infos: Record<string, CollateralAssetInfo>;
  total_collateral_value: number;
  borrowed_asset: string;
  max_borrowed_amount: string;
  max_borrowed_value: number;
  created_at: number;
  expires_at: number;
}

// ============================================================================
// Do Loan Types
// ============================================================================

export interface DoLoanRequest {
  borrow_request: {
    quote_id: string;
    borrowed_amount: string;
    collateral_assets: Record<string, string>;
  };
  quoted_max_borrow_value: number;
  collateral_receiver_address?: string;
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

export interface QuestRedeemAmountRequest {
  user_id: string;
  account_id: string;
}

export interface QuestRedeemAmountResponse {
  status: 'success' | 'error';
  message?: string;
  redeem_amount?: number;
  borrowed_value?: number;
  borrowed_interest_cost?: number;
}

// ============================================================================
// Repay Types
// ============================================================================

export interface DoRepayRequest {
  user_id: string;
  account_id: string;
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
  user_id: string;
  account_id: string;
  account_status: 'active' | 'liquidating' | string;
  balances: Record<string, number>;
  borrowed_usdc: string;
  accumulated_interest: string;
  interest_rate: number;
  total_collateral_value: number;
  collateral_ratio: number;
  liquidation_strength: number;
  liquidation_threshold: number;
  margin_call_threshold: number;
  do_liquidation_flag: boolean;
  is_bankrupt: boolean;
  created_at: string;
  updated_at: string;
}

export interface GetAccountByIdsRequest {
  account_ids: string[];
}

export interface GetAccountByIdsResponse {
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

export function ping() {
  return request.get<string>('/api/cross-margin/ping', {
    rawResponse: true,
  });
}

export function healthCheck() {
  return request.get<HealthCheckResponse>('/api/cross-margin/hc', {
    rawResponse: true,
  });
}

export function getStatus() {
  return request.get<StatusResponse>('/api/cross-margin/v1/status', {
    rawResponse: true,
  });
}

// ============================================================================
// API Functions - General Info
// ============================================================================

export function getGeneralInfo() {
  return request.get<GeneralInfoResponse>('/api/cross-margin/v1/general_info', {
    rawResponse: true,
  });
}

// ============================================================================
// API Functions - Exchange
// ============================================================================

export function postExchange(data: ExchangeRequest) {
  return request.post<ExchangeResponse>('/api/cross-margin/v1/exchange', {
    data,
    rawResponse: true,
  });
}

// ============================================================================
// API Functions - Borrowing
// ============================================================================

export function questLoanAmount(data: QuestLoanAmountRequest) {
  return request.post<QuestLoanAmountResponse>(
    '/api/cross-margin/v1/quest_loan_amount',
    {
      data,
      rawResponse: true,
    },
  );
}

export function doLoan(data: DoLoanRequest, userId: string) {
  return request.post<DoLoanResponse>('/api/cross-margin/v1/do_loan', {
    data,
    rawResponse: true,
    headers: {
      'X-User-Id': userId,
    },
  });
}

export function questRedeemAmount(data: QuestRedeemAmountRequest) {
  return request.post<QuestRedeemAmountResponse>(
    '/api/cross-margin/v1/quest_redeem_amount',
    {
      data,
      rawResponse: true,
    },
  );
}

export function doRepay(data: DoRepayRequest) {
  return request.post<DoRepayResponse>('/api/cross-margin/v1/do_repay', {
    data,
    rawResponse: true,
  });
}

// ============================================================================
// API Functions - Subaccounts
// ============================================================================

export function createSubaccount(data: CreateSubaccountRequest) {
  return request.post<CreateSubaccountResponse>(
    '/api/cross-margin/v1/subaccounts/create',
    {
      data,
      rawResponse: true,
    },
  );
}

export function listSubaccounts(walletAddress: string) {
  return request.get<ListSubaccountsResponse>(
    '/api/cross-margin/v1/subaccounts',
    {
      params: { walletAddress },
      rawResponse: true,
    },
  );
}

export function refreshSubaccounts(data: RefreshSubaccountsRequest) {
  return request.post<RefreshSubaccountsResponse>(
    '/api/cross-margin/internal/subaccounts/refresh',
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
    '/api/cross-margin/v1/get_account_by_ids',
    {
      data,
      rawResponse: true,
    },
  );
}

export function getAccounts() {
  return request.post<GetAccountsResponse>(
    '/api/cross-margin/v1/get_accounts',
    {
      rawResponse: true,
    },
  );
}

// ============================================================================
// API Functions - Internal/Debug (Mock Data)
// ============================================================================

export function addMockPosition(data: AddMockPositionRequest) {
  return request.post<AddMockPositionResponse>(
    '/api/cross-margin/internal/add_mock_position',
    {
      data,
      rawResponse: true,
    },
  );
}

export function mockPrice(data: MockPriceRequest) {
  return request.post<MockPriceResponse>(
    '/api/cross-margin/internal/mock_md_price',
    {
      data,
      rawResponse: true,
    },
  );
}

export function clearMockPrice(data: ClearMockPriceRequest) {
  return request.post<ClearMockPriceResponse>(
    '/api/cross-margin/internal/clear_mock_md_price',
    {
      data,
      rawResponse: true,
    },
  );
}

export function clearAllMockPrices() {
  return request.post<ClearAllMockPricesResponse>(
    '/api/cross-margin/internal/clear_all_mock_md_prices',
    {
      rawResponse: true,
    },
  );
}

export function mockDepth(data: MockDepthRequest) {
  return request.post<MockDepthResponse>(
    '/api/cross-margin/internal/mock_md_depth',
    {
      data,
      rawResponse: true,
    },
  );
}

export function clearMockDepth(data: ClearMockDepthRequest) {
  return request.post<ClearMockDepthResponse>(
    '/api/cross-margin/internal/clear_mock_md_depth',
    {
      data,
      rawResponse: true,
    },
  );
}

export function clearAllMockDepths() {
  return request.post<ClearAllMockDepthsResponse>(
    '/api/cross-margin/internal/clear_all_mock_md_depths',
    {
      rawResponse: true,
    },
  );
}
