import { NextRequest, NextResponse } from 'next/server';
import { get, post, put } from './createJwt';
import { AxiosError } from 'axios';

const NOAH_BASE_URL =
  process.env.NOAH_BASE_URL || 'https://api.sandbox.noah.com';
const NOAH_API_KEY = process.env.NOAH_API_KEY;

let NOAH_PRIVATE_KEY = process.env.NOAH_PRIVATE_KEY?.replaceAll('\\n', '\n');
if (!NOAH_PRIVATE_KEY) {
  process.loadEnvFile('/app/.env');
  NOAH_PRIVATE_KEY = process.env.NOAH_PRIVATE_KEY?.replaceAll('\\n', '\n');
}

// Determine if we're in production environment
const isProduction =
  NOAH_BASE_URL.includes('api.noah.com') && !NOAH_BASE_URL.includes('sandbox');

const privateKey = NOAH_PRIVATE_KEY;

// Validate configuration
if (isProduction && !privateKey) {
  throw new Error('Private key is required for production environment. ');
}

if (!isProduction && !privateKey && !NOAH_API_KEY) {
  throw new Error(
    'Either NOAH_PRIVATE_KEY (for JWT) or NOAH_API_KEY (for API key auth) is required for sandbox environment.',
  );
}

// Helper function for Noah API requests using JWT
async function noahApiRequestWithJWT(
  endpoint: string,
  options: {
    method?: string;
    data?: Record<string, unknown>;
    queryParams?: Record<string, string | number>;
  } = {},
) {
  const { method = 'GET', data, queryParams } = options;

  if (!privateKey) {
    throw new Error('Private key not available for JWT authentication');
  }

  try {
    switch (method) {
      case 'GET':
        const getResponse = await get({
          path: endpoint,
          privateKey,
          queryParams,
        });
        return getResponse.data;

      case 'POST':
        const postResponse = await post({
          path: endpoint,
          privateKey,
          data: data || {},
        });
        return postResponse.data;

      case 'PUT':
        const putResponse = await put({
          path: endpoint,
          privateKey,
          data: data || {},
        });
        return putResponse.data;

      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }
  } catch (error) {
    console.error('Noah API JWT request error:', error);
    throw error;
  }
}

// Helper function for Noah API requests using API Key
async function noahApiRequestWithApiKey(
  endpoint: string,
  options: RequestInit = {},
) {
  if (!NOAH_API_KEY) {
    throw new Error('API key not available for API key authentication');
  }

  const response = await fetch(`${NOAH_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': NOAH_API_KEY,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Noah API error: ${response.status} ${error}`);
  }

  return response.json();
}

// Main helper function that chooses authentication method
async function noahApiRequest(
  endpoint: string,
  options: {
    method?: string;
    data?: Record<string, unknown>;
    queryParams?: Record<string, string | number>;
  } = {},
) {
  const { method = 'GET', data } = options;

  // Use JWT authentication if private key is available
  if (privateKey) {
    console.log(`Using JWT authentication for ${method} ${endpoint}`);
    return await noahApiRequestWithJWT(endpoint, options);
  }

  // Fall back to API key authentication (sandbox only)
  if (!isProduction && NOAH_API_KEY) {
    console.log(`Using API Key authentication for ${method} ${endpoint}`);
    const requestOptions: RequestInit = {
      method,
    };

    if (data && (method === 'POST' || method === 'PUT')) {
      requestOptions.body = JSON.stringify(data);
    }

    return await noahApiRequestWithApiKey(endpoint, requestOptions);
  }

  throw new Error('No valid authentication method available');
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const customerId = searchParams.get('customerId');

    if (!action) {
      return NextResponse.json(
        { error: 'Action parameter is required' },
        { status: 400 },
      );
    }

    switch (action) {
      case 'getCustomer':
        if (!customerId) {
          return NextResponse.json(
            { error: 'customerId parameter is required' },
            { status: 400 },
          );
        }
        try {
          const customer = await noahApiRequest(`/v1/customers/${customerId}`);
          return NextResponse.json(customer);
        } catch (e) {
          if (
            (e as Error).toString().includes('not found') ||
            (e as AxiosError<{ Detail?: string }>)?.response?.data?.Detail ===
              'not found'
          ) {
            return NextResponse.json(null);
          }
          throw e;
        }

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Noah API GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (!action) {
      return NextResponse.json(
        { error: 'Action parameter is required' },
        { status: 400 },
      );
    }

    const body = await request.json();

    switch (action) {
      case 'createOnboardSession':
        const { customerId, returnUrl } = body;

        if (!customerId || !returnUrl) {
          return NextResponse.json(
            { error: 'customerId and returnUrl are required' },
            { status: 400 },
          );
        }

        const onboardSession = await noahApiRequest(
          `/v1/onboarding/${customerId}`,
          {
            method: 'POST',
            data: {
              ReturnURL: returnUrl,
            },
          },
        );

        return NextResponse.json(onboardSession);

      case 'bankDepositToOnChainAddress':
        const resp = await noahApiRequest(
          '/v1/workflows/bank-deposit-to-onchain-address',
          {
            method: 'POST',
            data: body,
          },
        );
        return NextResponse.json(resp);

      case 'createFiatPayment':
        const {
          PaymentMethodCategory,
          FiatCurrency,
          CryptoCurrency,
          FiatAmount,
          ReturnURL,
          ExternalID,
          CustomerID,
          Customer,
          LineItems,
          Nonce,
        } = body;

        const fiatPayment = await noahApiRequest('/v1/checkout/payin/fiat', {
          method: 'POST',
          data: {
            PaymentMethodCategory,
            FiatCurrency,
            CryptoCurrency,
            FiatAmount,
            ReturnURL,
            ExternalID,
            CustomerID,
            Customer,
            LineItems,
            Nonce,
          },
        });

        return NextResponse.json(fiatPayment);

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Noah API POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
