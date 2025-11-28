import { parseErrorMessage } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';

const COINGLASS_API_KEY = process.env.COINGLASS_API_KEY;
const COINGLASS_BASE_URL = 'https://open-api-v4.coinglass.com';

if (!COINGLASS_API_KEY) {
  process.loadEnvFile('/app/.env');
  if (!COINGLASS_API_KEY) {
    console.warn(
      'COINGLASS_API_KEY is not set. Coinglass API calls will fail.',
    );
  }
}

// Helper function for Coinglass API requests
async function coinglassApiRequest(
  endpoint: string,
  queryParams?: Record<string, string>,
) {
  if (!COINGLASS_API_KEY) {
    throw new Error('COINGLASS_API_KEY is not configured');
  }

  let url = `${COINGLASS_BASE_URL}${endpoint}`;
  if (queryParams) {
    url = `${url}?${new URLSearchParams(queryParams).toString()}`;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'CG-API-KEY': COINGLASS_API_KEY,
      accept: 'application/json',
    },
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Coinglass API error: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  return response.json();
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const range = searchParams.get('range') || '3d';

    if (!symbol) {
      return NextResponse.json(
        { error: 'symbol parameter is required' },
        { status: 400 },
      );
    }

    // Validate range parameter
    const validRanges = ['12h', '24h', '3d', '7d', '30d', '90d', '180d', '1y'];
    if (!validRanges.includes(range)) {
      return NextResponse.json(
        { error: `range must be one of: ${validRanges.join(', ')}` },
        { status: 400 },
      );
    }

    const data = await coinglassApiRequest(
      '/api/futures/liquidation/aggregated-heatmap/model1',
      {
        symbol,
        range,
      },
    );
    return NextResponse.json(data);
  } catch (error) {
    console.error('Coinglass API error:', error);
    const errObj = parseErrorMessage<ErrorDetails>(
      (error as { message: string })?.message,
    );

    if (errObj.details?.message) {
      return NextResponse.json(
        {
          error: errObj.details.message,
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
}
