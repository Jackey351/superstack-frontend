export async function requestMoonpaySignature(
  url: string,
): Promise<{ signature: string }> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/moonpay/sign`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    },
  );
  const data = await res.json();
  return data;
}

export async function fetchCoinbaseToken(
  address: string,
  asset: string = 'SOL',
) {
  try {
    const result = await fetch(
      `${process.env.NEXT_PUBLIC_WALLET_BASE_URL}/ramp/coinbase`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          addresses: [
            {
              address,
              blockchains: ['solana'],
            },
          ],
          assets: [asset],
        }),
      },
    );
    const { token } = await result.json();
    return token;
  } catch (error) {
    console.error('error', error);
    return null;
  }
}

// export enum CoinbaseTxStatus {
//   IN_PROGRESS = 'ONRAMP_TRANSACTION_STATUS_IN_PROGRESS',
//   SUCCESS = 'ONRAMP_TRANSACTION_STATUS_SUCCESS',
//   FAILED = 'ONRAMP_TRANSACTION_STATUS_FAILED',
// }

// type CoinbaseTxStatusResponse = {
//   transactions: {
//     status: CoinbaseTxStatus;
//   }[];
//   next_page_key: string;
// };

type CoinbaseOfframpTxResponse = {
  transactions: CoinbaseOfframpTx[];
  next_page_key: string;
};

export type CoinbaseOfframpTx = {
  status:
    | 'TRANSACTION_STATUS_STARTED'
    | 'TRANSACTION_STATUS_SUCCESS'
    | 'TRANSACTION_STATUS_FAILED';
  asset: string;
  network: string;
  sell_amount: string;
  total: string;
  subtotal: string;
  coinbase_fee: string;
  exchange_rate: string;
  from_address: string;
  to_address: string;
  tx_hash: string;
};

export async function checkCoinbaseOfframpTxStatus(
  partnerUserId: string,
): Promise<CoinbaseOfframpTx | null> {
  try {
    const result = await fetch(
      `${process.env.NEXT_PUBLIC_WALLET_BASE_URL}/ramp/coinbase/offramp/status?partner_user_id=${partnerUserId}`,
    );
    const data = (await result.json()) as CoinbaseOfframpTxResponse;
    console.log('checkCoinbaseOfframpTxStatus: ', data);
    if (data.transactions && data.transactions.length > 0) {
      return data.transactions[0];
    }
    return null;
  } catch (e) {
    console.error('error', e);
    return null;
  }
}

// export function fetchCoinbaseToken(address: string) {
//   return request.post<{
//     data: {
//       token: string;
//       channel_id: string;
//     };
//   }>('https://api.developer.coinbase.com/onramp/v1/token', {
//     data: {
//       addresses: [
//         {
//           address,
//           blockchains: ['solana'],
//         },
//       ],
//       assets: ['SOL'],
//     },
//   });
// }
