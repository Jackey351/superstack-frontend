import { NextRequest, NextResponse } from 'next/server';

const MOONPAY_API_BASE_URL = 'https://api.moonpay.com/v3';
const MOONPAY_API_KEY = process.env.NEXT_PUBLIC_MOONPAY_API_KEY;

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

    switch (action) {
      case 'buy-quote':
        const body = await request.json();
        body.apiKey = MOONPAY_API_KEY;
        // Basic field validation
        const requiredFields = [
          'currencyCode',
          'baseCurrencyCode',
          'baseCurrencyAmount',
        ];
        for (const field of requiredFields) {
          if (!body[field]) {
            return NextResponse.json(
              { error: `Missing required parameter: ${field}` },
              { status: 400 },
            );
          }
        }

        const apiUrl = `${MOONPAY_API_BASE_URL}/currencies/${body.currencyCode}/buy_quote`;

        const apiResponse = await fetch(
          `${apiUrl}?${new URLSearchParams(body).toString()}`,
        );

        const apiResponseJson = await apiResponse.json();

        if (!apiResponse.ok) {
          console.error(
            'MoonPay Buy Quote API error:',
            apiResponse.status,
            apiResponseJson,
          );
          let errorMsg = 'Failed to get buy quote';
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
    console.error('Internal error in buy-quote route:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
