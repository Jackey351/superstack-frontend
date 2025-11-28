// Noah API type definitions

export interface NoahCustomer {
  Type: 'Individual' | 'Business';
  CustomerID: string;
  Created: string;
  DateOfBirth: string;
  FullName: {
    FirstName: string;
    LastName: string;
    MiddleName: string;
  };
  Identities: [
    {
      IssuingCountry: string;
      IDNumber: string;
      IssuedDate: string;
      ExpiryDate: string;
      IDType:
        | 'DrivingLicense'
        | 'NationalIDCard'
        | 'Passport'
        | 'AddressProof'
        | 'ResidencePermit'
        | 'TaxID';
    },
  ];
  PrimaryResidence: {
    Street: string;
    Street2: string;
    City: string;
    PostCode: string;
    State: string;
    Country: string;
  };
  Verification: {
    Model: string;
    Status: 'Approved' | 'Pending' | 'Declined';
  };
}

export interface NoahOnboardSession {
  HostedURL: string;
}

export interface NoahLineItem {
  Description: string;
  Quantity: string;
  UnitAmount: string;
  TotalAmount: string;
}

export interface CreateFiatPaymentRequest {
  PaymentMethodCategory: 'Bank' | 'Card';
  FiatCurrency: 'USD';
  CryptoCurrency: 'USDC' | 'USDC_TEST';
  FiatAmount: string;
  ReturnURL: string;
  ExternalID: string; // A unique identifier used in the business system to store a reference for the transaction
  CustomerID: string;
  Customer?: unknown;
  LineItems: NoahLineItem[];
  Nonce: string;
}

export interface NoahFiatPaymentResponse {
  HostedURL: string;
}

export interface NoahApiError {
  error: string;
}

// API Route request/response types
export interface CreateOnboardSessionRequest {
  customerId: string;
  returnUrl: string;
}

export interface GetCustomerRequest {
  customerId: string;
}

// Supported Noah API actions
export type NoahApiAction =
  | 'getCustomer'
  | 'createOnboardSession'
  | 'createFiatPayment';
