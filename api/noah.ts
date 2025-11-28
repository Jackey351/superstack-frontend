// Client-side functions to call our Next.js API routes for Noah API

import type {
  NoahCustomer,
  NoahOnboardSession,
  CreateFiatPaymentRequest,
  NoahFiatPaymentResponse,
  NoahLineItem,
} from '@/types/noah';

export const getNoahOnboardSessionUrl = async (
  customerId: string,
  returnUrl: string,
): Promise<string> => {
  const response = await fetch('/api/noah?action=createOnboardSession', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      customerId,
      returnUrl,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create onboard session');
  }

  const json: NoahOnboardSession = await response.json();
  console.log('getNoahOnboardSessionUrl: ', json);
  return json.HostedURL;
};

export const getCustomerById = async (
  customerId: string,
): Promise<NoahCustomer | null> => {
  const response = await fetch(
    `/api/noah?action=getCustomer&customerId=${encodeURIComponent(customerId)}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get customer');
  }

  const json: NoahCustomer = await response.json();
  console.log('getCustomerById: ', json);
  return json;
};

// Re-export types for convenience
export type { CreateFiatPaymentRequest, NoahLineItem };

export const createFiatPayment = async (
  request: CreateFiatPaymentRequest,
): Promise<NoahFiatPaymentResponse> => {
  const response = await fetch('/api/noah?action=createFiatPayment', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create fiat payment');
  }

  const json: NoahFiatPaymentResponse = await response.json();
  console.log('createFiatPayment: ', json);
  return json;
};

export interface BankDepositToOnChainAddressRequest {
  CustomerID: string;
  FiatCurrency: 'USD';
  CryptoCurrency: 'USDC' | 'USDC_TEST';
  Network: 'Solana' | 'SolanaDevnet';
  DestinationAddress: {
    Address: string;
  };
}

export interface NoahBankDepositToOnChainAddressResponse {
  PaymentMethodID: string;
  PaymentMethodType: string;
  Reference: string;
  AccountNumber: string;
  AccountHolderName: string;
  BankCode: string;
  BankName: string;
  BankAddress: {
    Street: string;
    Street2: string;
    City: string;
    PostCode: string;
    State: string;
    Country: string;
  };
}
export const bankDepositToOnChainAddress = async (
  request: BankDepositToOnChainAddressRequest,
): Promise<NoahBankDepositToOnChainAddressResponse> => {
  const response = await fetch('/api/noah?action=bankDepositToOnChainAddress', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(
      error.error || 'Failed to bank deposit to on chain address',
    );
  }

  const json: NoahBankDepositToOnChainAddressResponse = await response.json();
  console.log('bankDepositToOnChainAddress: ', json);
  return json;
};
