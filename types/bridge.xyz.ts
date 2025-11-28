// Bridge API type definitions

export interface BridgeKYCLinksResp {
  count: number;
  data: BridgeKYCLinks[];
}

export interface BridgeKYCLinks {
  id: string;
  type: string;
  email: string;
  kyc_link: string;
  tos_link: string;
  full_name: string;
  created_at: string;
  kyc_status: string;
  tos_status: string;
  customer_id: string;
  rejection_reasons: [];
  persona_inquiry_type: string;
}

export interface TransferDetail {
  id: string;
  client_reference_id: string;
  state: string;
  on_behalf_of: string;
  amount: string;
  currency: string;
  developer_fee: string;
  source: {
    payment_rail: string;
    currency: string;
    from_address: string;
  };
  destination: {
    payment_rail: string;
    currency: string;
    external_account_id: string;
  };
  source_deposit_instructions: {
    payment_rail: string;
    amount: string;
    currency: string;
    from_address: string;
    to_address: string;
  } & {
    payment_rail: string;
    currency: string;
    amount: string;
    deposit_message: string;
    bank_account_number: string;
    bank_routing_number: string;
    bank_beneficiary_name: string;
    bank_beneficiary_address: string;
    bank_name: string;
    bank_address: string;
  };
  receipt: {
    initial_amount: string;
    developer_fee: string;
    exchange_fee: string;
    subtotal_amount: string;
    gas_fe: string;
    final_amount: string;
    url: string;
  };
  created_at: string;
  updated_at: string;
}

export interface ExternalAccountsResp {
  count: number;
  data: ExternalAccount[];
}

export interface ExternalAccount {
  id: string;
  customer_id: string;
  created_at: string;
  updated_at: string;
  bank_name: string;
  account_name: string;
  account_owner_name: string;
  active: boolean;
  currency: string;
  account_owner_type: string;
  account_type: string;
  first_name: string;
  last_name: string;
  business_name: null;
  account?: {
    last_4: string;
    routing_number: string;
    checking_or_savings: string;
  };
  clabe?: {
    last_4: string;
  };
  iban?: {
    bic: string;
    country: string;
    last_4: string;
  };
  beneficiary_address_valid: boolean;
  last_4: string;
}

export interface CreateExternalAccountsRequest {
  currency: string;
  account_type: string;
  bank_name: string;
  account_name: string;
  first_name: string;
  last_name: string;
  account_owner_type: string;
  account_owner_name: string;
  account: {
    routing_number: string;
    account_number: string;
    checking_or_savings: string;
  };
  address: {
    street_line_1: string;
    country: string;
    state: string;
    city: string;
    postal_code: string;
  };
}

export interface BankDepositToOnChainAddressRequest {
  on_behalf_of: string;
  source: {
    payment_rail: string;
    currency: string;
  };
  destination: {
    payment_rail: string;
    currency: string;
    to_address: string;
  };
  features: {
    flexible_amount: boolean;
  };
  developer_fee_percent?: string;
}

export interface BridgeBankDepositToOnChainAddressResponse {
  id: string;
  client_reference_id: null;
  state: string;
  on_behalf_of: string;
  currency: string;
  amount: null;
  developer_fee: string;
  source: {
    payment_rail: string;
    currency: string;
    from_address: string;
  };
  created_at: string;
  updated_at: string;
  destination: {
    payment_rail: string;
    currency: string;
    to_address: string;
  };
  source_deposit_instructions: {
    payment_rail: string;
    currency: string;
    amount: string;
    deposit_message: string;
    bank_account_number: string;
    bank_routing_number: string;
    bank_beneficiary_name: string;
    bank_beneficiary_address: string;
    bank_name: string;
    bank_address: string;
  };
  features: {
    flexible_amount: boolean;
  };
}

export interface WithdrawRequest {
  on_behalf_of: string;
  source: {
    payment_rail: string;
    currency: string;
    from_address: string;
  };
  destination: {
    payment_rail: string;
    currency: string;
    external_account_id: string;
  };
  features: {
    flexible_amount: boolean;
  };
  // user_id: string;
  // user_network: string;
  // user_address: string;
  // target_network: string;
  // target_address: string;
  // amount_in: string;
  // deadline: number;
  // sig: string;
  developer_fee_percent?: string;
}

export interface WithdrawResponse {
  id: string;
  client_reference_id: null;
  state: string;
  on_behalf_of: string;
  currency: string;
  amount: null;
  developer_fee: string;
  source: {
    payment_rail: string;
    currency: string;
    from_address: string;
  };
  created_at: string;
  updated_at: string;
  destination: {
    payment_rail: string;
    currency: string;
    external_account_id: string;
    imad: string;
    omad: string;
    trace_number: string;
  };
  source_deposit_instructions: {
    payment_rail: string;
    amount: null;
    currency: string;
    to_address: string;
    from_address: string;
  };
  features: {
    flexible_amount: boolean;
  };
}
