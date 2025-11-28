import { OnrampQuoteRequestBody } from '@/app/api/coinbase/route';

export interface OnrampQuoteResponse {
  payment_total: {
    value: string;
    currency: string;
  };
  payment_subtotal: {
    value: string;
    currency: string;
  };
  purchase_amount: {
    value: string;
    currency: string;
  };
  coinbase_fee: {
    value: string;
    currency: string;
  };
  network_fee: {
    value: string;
    currency: string;
  };
  quote_id: string;
  onramp_url: string;
}

export const getCoinbaseOnrampQuote = async (
  onrampQuoteRequestBody: OnrampQuoteRequestBody,
): Promise<OnrampQuoteResponse> => {
  const response = await fetch('/api/coinbase?action=onramp-quote', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(onrampQuoteRequestBody),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create onboard session');
  }

  const json: OnrampQuoteResponse = await response.json();
  console.log('getOnrampQuoteResponse: ', json);
  return json;
};
