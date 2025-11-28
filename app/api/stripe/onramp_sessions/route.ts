'use server';

import axios from 'axios';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { solanaAddress, solAmount } = (await request.json()) as {
    solanaAddress: string;
    solAmount: number;
  };

  console.log(process.env.STRIPE_SECRET_KEY! + ':');
  const res = await axios
    .post<{
      client_secret: string;
    }>(
      'https://api.stripe.com/v1/crypto/onramp_sessions',
      {
        wallet_addresses: {
          solana: solanaAddress,
        },
        destination_amount: solAmount,
        destination_currency: 'sol',
        source_currency: 'usd',
      },
      {
        headers: {
          Authorization: `Basic ${Buffer.from(process.env.STRIPE_SECRET_KEY! + ':').toString('base64')}`,
          // Authorization: `Basic ${process.env.STRIPE_SECRET_KEY}:`,
        },
      },
    )
    .catch((err) => {
      console.log(err);
    });
  console.log(res);

  return NextResponse.json({ client_secret: null });
}
