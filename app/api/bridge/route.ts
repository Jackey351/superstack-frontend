import { parseErrorMessage } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const BRIDGE_BASE_URL =
  process.env.BRIDGE_BASE_URL || 'https://api.sandbox.bridge.xyz';
const BRIDGE_API_KEY = process.env.BRIDGE_API_KEY;

if (!BRIDGE_API_KEY) {
  process.loadEnvFile('/app/.env');
  if (!BRIDGE_API_KEY) {
    throw new Error('BRIDGE_API_KEY (for API key auth) is required');
  }
}

// Helper function for Bridge API requests using API Key
async function bridgeApiRequestWithApiKey(
  endpoint: string,
  options: RequestInit = {},
) {
  if (!BRIDGE_API_KEY) {
    throw new Error('API key not available for API key authentication');
  }

  const response = await fetch(`${BRIDGE_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Api-Key': BRIDGE_API_KEY,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Bridge API error: ${response.status} ${error}`);
  }

  return response.json();
}

// Main helper function that chooses authentication method
async function bridgeApiRequest(
  endpoint: string,
  options: {
    method?: string;
    data?: Record<string, unknown>;
    queryParams?: Record<string, string>;
    headers?: Record<string, string>;
  } = {},
) {
  const { method = 'GET', data, queryParams, headers } = options;

  if (BRIDGE_API_KEY) {
    console.log(`Using API Key authentication for ${method} ${endpoint}`);
    const requestOptions: RequestInit = {
      method,
      headers,
    };

    if (data && (method === 'POST' || method === 'PUT')) {
      requestOptions.body = JSON.stringify(data);
    } else if (queryParams && method === 'GET') {
      endpoint = `${endpoint}?${new URLSearchParams(queryParams).toString()}`;
      console.log(endpoint);
    }

    return await bridgeApiRequestWithApiKey(endpoint, requestOptions);
  }

  throw new Error('No valid authentication method available');
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const customerId = searchParams.get('customerId');
    const transferId = searchParams.get('transferId');
    const externalAccountId = searchParams.get('externalAccountId');

    if (!action) {
      return NextResponse.json(
        { error: 'Action parameter is required' },
        { status: 400 },
      );
    }

    switch (action) {
      case 'getBridgeKYCLinks':
        if (!customerId) {
          return NextResponse.json(
            { error: 'customerId parameter is required' },
            { status: 400 },
          );
        }
        const kycLinksResp = await bridgeApiRequest(`/v0/kyc_links`, {
          queryParams: { customer_id: customerId },
        });
        return NextResponse.json(kycLinksResp);

      case 'getTransferDetail':
        if (!transferId) {
          return NextResponse.json(
            { error: 'transferId parameter is required' },
            { status: 400 },
          );
        }
        const transferDetailResp = await bridgeApiRequest(
          `/v0/transfers/${transferId}`,
        );
        return NextResponse.json(transferDetailResp);

      case 'getExternalAccounts':
        if (!customerId) {
          return NextResponse.json(
            { error: 'customerId parameter is required' },
            { status: 400 },
          );
        }

        const getExternalAccountsResp = await bridgeApiRequest(
          `/v0/customers/${customerId}/external_accounts`,
        );
        return NextResponse.json(getExternalAccountsResp);

      case 'getExternalAccount':
        if (!customerId) {
          return NextResponse.json(
            { error: 'customerId parameter is required' },
            { status: 400 },
          );
        }
        if (!externalAccountId) {
          return NextResponse.json(
            { error: 'externalAccountId parameter is required' },
            { status: 400 },
          );
        }

        const getExternalAccountResp = await bridgeApiRequest(
          `/v0/customers/${customerId}/external_accounts/${externalAccountId}`,
        );
        return NextResponse.json(getExternalAccountResp);

      case 'transfers':
        if (!transferId) {
          return NextResponse.json(
            { error: 'transferId parameter is required' },
            { status: 400 },
          );
        }

        const transferResp = await bridgeApiRequest(
          `/v0/transfers/${transferId}`,
        );
        return NextResponse.json(transferResp);

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Bridge API GET error:', error);
    const errObj = parseErrorMessage<ErrorDetails>(
      (error as { message: string })?.message,
    );
    const innerError =
      errObj.details?.source?.key &&
      Object.values(errObj.details?.source?.key)[0];

    if (innerError || errObj.details?.message) {
      return NextResponse.json(
        {
          error: innerError || errObj.details?.message,
        },
        { status: 500 },
      );
    }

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
    const customerId = searchParams.get('customerId');

    if (!action) {
      return NextResponse.json(
        { error: 'Action parameter is required' },
        { status: 400 },
      );
    }

    const body = await request.json();

    switch (action) {
      case 'createBridgeKYCLinks':
        const { fullName, email, returnUrl } = body;

        if (!fullName || !email) {
          return NextResponse.json(
            { error: 'fullName and email are required' },
            { status: 400 },
          );
        }
        try {
          const kycResp = await bridgeApiRequest(`/v0/kyc_links`, {
            method: 'POST',
            data: {
              full_name: fullName,
              email,
              type: 'individual',
              endorsements: ['spei'],
              redirect_uri: returnUrl,
            },
            headers: { 'Idempotency-Key': uuidv4() },
          });

          return NextResponse.json(kycResp);
        } catch (error) {
          const errObj = parseErrorMessage<ErrorDetails>(
            (error as { message: string })?.message,
          );
          if (errObj.details?.code === 'duplicate_record') {
            return NextResponse.json(errObj.details.existing_kyc_link);
          }
          throw error;
        }
      case 'bankDepositToOnChainAddress':
      case 'withdraw':
        const transfersResp = await bridgeApiRequest('/v0/transfers', {
          method: 'POST',
          data: body,
          headers: { 'Idempotency-Key': uuidv4() },
        });
        return NextResponse.json(transfersResp);

      case 'createExternalAccount':
        console.log(body);
        const createExternalAccountResp = await bridgeApiRequest(
          `/v0/customers/${customerId}/external_accounts`,
          {
            method: 'POST',
            data: body,
            headers: { 'Idempotency-Key': uuidv4() },
          },
        );
        return NextResponse.json(createExternalAccountResp);

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Bridge API POST error:', error);
    const errObj = parseErrorMessage<ErrorDetails>(
      (error as { message: string })?.message,
    );

    const innerError =
      errObj.details?.source?.key &&
      `${Object.keys(errObj.details?.source?.key)[0]} ${Object.values(errObj.details?.source?.key)[0]}`;

    if (innerError || errObj.details?.message) {
      return NextResponse.json(
        {
          error: innerError || errObj.details?.message,
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}

interface ErrorDetails {
  code?: string;
  message?: string;
  existing_kyc_link: object;
  source?: {
    location?: string;
    key?: { [field: string]: unknown };
  };
}
