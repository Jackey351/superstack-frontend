import React, { useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'react-router';
import { requestMoonpaySignature } from '@/api/buyToken';

const MoonPayBuyWidget = dynamic(
  () => import('@moonpay/moonpay-react').then((mod) => mod.MoonPayBuyWidget),
  {
    ssr: false,
  },
);

const Moonpay = () => {
  const [searchParams] = useSearchParams();
  const amount = searchParams.get('amount');
  const address = searchParams.get('address');

  const handleGetSignature = useCallback(
    async (url: string): Promise<string> => {
      return requestMoonpaySignature(url).then((res) => res.signature);
    },
    [],
  );

  return (
    <div className="h-full w-full">
      <MoonPayBuyWidget
        variant="overlay"
        useOverlay={false}
        useWarnBeforeRefresh
        baseCurrencyCode="usd"
        currencyCode="sol"
        quoteCurrencyAmount={amount ?? undefined}
        onUrlSignatureRequested={handleGetSignature}
        walletAddress={address ?? ''}
        visible
        style={{
          width: 360,
          height: '100%',
        }}
      />
    </div>
  );
};

export default Moonpay;
