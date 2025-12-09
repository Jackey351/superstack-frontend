import { NextRequest, NextResponse } from 'next/server';

const COINBASE_API_BASE_URL = 'https://api.developer.coinbase.com';

export interface OnrampQuoteRequestBody {
  purchase_currency: string;
  purchase_network?: string;
  payment_amount: string;
  payment_currency: string;
  payment_method: string;
  country: string;
  subdivision?: string;
  destination_address?: string;
}

export async function POST(request: NextRequest) {
  try {
    const COINBASE_CLIENT_KEY = process.env.COINBASE_CLIENT_KEY;
    if (!COINBASE_CLIENT_KEY) {
      console.error('COINBASE_CLIENT_KEY is not configured');
      return NextResponse.json(
        { error: 'Service not configured' },
        { status: 503 },
      );
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (!action) {
      return NextResponse.json(
        { error: 'Action parameter is required' },
        { status: 400 },
      );
    }

    switch (action) {
      case 'onramp-quote':
        const body: OnrampQuoteRequestBody = await request.json();

        // 基本字段校验
        const requiredFields = [
          'purchase_currency',
          'payment_amount',
          'payment_currency',
          'payment_method',
          'country',
        ];

        for (const field of requiredFields) {
          if (!body[field as keyof OnrampQuoteRequestBody]) {
            return NextResponse.json(
              { error: `Missing required parameter: ${field}` },
              { status: 400 },
            );
          }
        }

        if (body.country === 'US' && !body.subdivision) {
          return NextResponse.json(
            { error: 'subdivision is required when country is US' },
            { status: 400 },
          );
        }

        const apiRequestBody = {
          purchase_currency: body.purchase_currency,
          purchase_network: body.purchase_network,
          payment_amount: body.payment_amount,
          payment_currency: body.payment_currency,
          payment_method: body.payment_method,
          country: body.country,
          subdivision: body.subdivision,
          destination_address: body.destination_address,
        };

        const apiResponse = await fetch(
          `${COINBASE_API_BASE_URL}/onramp/v1/buy/quote`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${COINBASE_CLIENT_KEY}`,
            },
            body: JSON.stringify(apiRequestBody),
          },
        );

        const apiResponseJson = await apiResponse.json();

        if (!apiResponse.ok) {
          console.error(
            'Coinbase Onramp API error:',
            apiResponse.status,
            apiResponseJson,
          );
          let errorMsg = 'Failed to create buy quote';
          try {
            errorMsg = apiResponseJson?.message || errorMsg;
          } catch (parseErr) {
            console.error(parseErr);
          }
          return NextResponse.json(
            { error: errorMsg },
            { status: apiResponse.status },
          );
        }

        return NextResponse.json(apiResponseJson, { status: 200 });
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (err) {
    console.error('Internal error in onramp-quote route:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
