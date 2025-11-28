export interface MoonpayBuyQuoteRequestBody {
  currencyCode: string;
  baseCurrencyCode: string;
  quoteCurrencyAmount?: number;
  baseCurrencyAmount: string;
  extraFeePercentage?: number;
  paymentMethod?: string;
  areFeesIncluded?: boolean;
  walletAddress?: string;
}

export interface Currency {
  id: string;
  createdAt: string;
  updatedAt: string;
  type: 'fiat' | 'crypto';
  name: string;
  code: string;
  precision: number;
  minBuyAmount: number;
  maxBuyAmount: number;
  isSellSupported: boolean;
  minSellAmount?: number;
  maxSellAmount?: number;
  addressRegex?: string;
  testnetAddressRegex?: string;
  supportsAddressTag?: boolean;
  addressTagRegex?: string | null;
  supportsTestMode?: boolean;
  isSuspended?: boolean;
  isSupportedInUs?: boolean;
  notAllowedUSStates?: string[];
  notAllowedCountries?: string[];
  metadata?: {
    contractAddress?: number;
    chainId?: string;
    networkCode?: string;
  };
}

export interface MoonpayBuyQuoteResponse {
  accountId: string;
  baseCurrency: Currency;
  baseCurrencyCode: string;
  baseCurrencyAmount: number;
  quoteCurrency: Currency;
  quoteCurrencyCode: string;
  quoteCurrencyAmount: number;
  quoteCurrencyPrice: number;
  paymentMethod: string;
  feeAmount: number;
  extraFeePercentage: number;
  extraFeeAmount: number;
  networkFeeAmount: number;
  networkFeeAmountNonRefundable: boolean;
  totalAmount: number;
  externalId: string | null;
  externalCustomerId: string | null;
  signature: string;
  expiresIn: number;
  expiresAt: string;
}

export const getMoonpayBuyQuote = async (
  buyQuoteRequestBody: MoonpayBuyQuoteRequestBody,
): Promise<MoonpayBuyQuoteResponse> => {
  const response = await fetch('/api/moonpay?action=buy-quote', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(buyQuoteRequestBody),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create buy quote');
  }

  const json: MoonpayBuyQuoteResponse = await response.json();
  console.log('getMoonpayBuyQuoteResponse: ', json);
  return json;
};
