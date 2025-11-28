import React, { FC, useCallback, useEffect, useState } from 'react';
import CoinbaseIcon from '@/public/wallet/coinbase.svg';
// import StripeIcon from '@/public/wallet/stripe.svg';
// import RobinhoodIcon from '@/public/wallet/robinhood.svg';
// import MoonpayIcon from '@/public/wallet/moonpay.svg';
import DisplayNumber from '@/components/DisplayNumber';
import { useCoinPrice } from '@/hooks/use-coin-price';
import { useNavigate } from 'react-router';
import {
  getOnrampBuyUrl,
  GetOnrampUrlWithSessionTokenParams,
} from '@coinbase/onchainkit/fund';
import { fetchCoinbaseToken } from '@/api/buyToken';
import { toast } from 'sonner';

const ProviderList: FC<{
  address: string;
  amount: string;
  symbol: string;
}> = ({ address, amount, symbol }) => {
  const [moonpayAmountUSD] = useState({
    amount: 0,
    error: false,
  });
  const [coinbaseAmountUSD, setCoinbaseAmountUSD] = useState({
    amount: 0,
    error: false,
  });
  const [stripeAmountUSD, setStripeAmountUSD] = useState({
    amount: 0,
    error: false,
  });
  const [robinhoodAmountUSD, setRobinhoodAmountUSD] = useState({
    amount: 0,
    error: false,
  });
  const { solToUsdc } = useCoinPrice();
  const navigate = useNavigate();

  const handleProviderClick = useCallback(
    (provider: string) => () => {
      switch (provider) {
        case 'Moonpay': {
          navigate(
            `/buy/moonpay?amount=${amount}&symbol=${symbol}&address=${address}`,
          );
          break;
        }
        case 'Coinbase Pay': {
          fetchCoinbaseToken(address).then((token) => {
            if (!token) {
              toast.error('Unable to initiate Coinbase Pay session');
              return;
            }
            const params: GetOnrampUrlWithSessionTokenParams = {
              sessionToken: token,
              presetCryptoAmount: Number(amount),
              redirectUrl: window.location.href,
            };
            const onrampBuyUrl = getOnrampBuyUrl(params);
            window.open(onrampBuyUrl, '_blank');
          });

          break;
        }
        case 'Stripe': {
          navigate('/buy/stripe');
          break;
        }
        case 'Robinhood': {
          navigate('/buy/robinhood');
          break;
        }
      }
    },
    [amount, navigate, symbol, address],
  );

  // useEffect(() => {
  //   const fetchPrice = () => {
  //     axios
  //       .get<{
  //         totalAmount: number;
  //       }>(`https://api.moonpay.com/v3/currencies/sol/buy_quote`, {
  //         params: {
  //           quoteCurrencyAmount: amount,
  //           areFeesIncluded: true,
  //           baseCurrencyCode: 'usd',
  //           paymentMethod: 'credit_debit_card',
  //           apiKey: process.env.NEXT_PUBLIC_MOONPAY_API_KEY,
  //         },
  //       })
  //       .then((res) => {
  //         setMoonpayAmountUSD({ amount: res.data.totalAmount, error: false });
  //       })
  //       .catch(() => {
  //         setMoonpayAmountUSD({ amount: 0, error: true });
  //       });
  //   };

  //   fetchPrice();
  //   const interval = setInterval(fetchPrice, 1000 * 10);
  //   return () => clearInterval(interval);
  // }, [amount]);
  useEffect(() => {
    setCoinbaseAmountUSD({
      amount: parseFloat(amount) * parseFloat(solToUsdc),
      error: false,
    });
    setStripeAmountUSD({
      amount: parseFloat(amount) * parseFloat(solToUsdc),
      error: false,
    });
    setRobinhoodAmountUSD({
      amount: parseFloat(amount) * parseFloat(solToUsdc),
      error: false,
    });
  }, [amount, solToUsdc]);

  const lowestPrice = Math.min(
    coinbaseAmountUSD.amount,
    stripeAmountUSD.amount,
    robinhoodAmountUSD.amount,
    moonpayAmountUSD.amount,
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="text-sm text-slate-400">Providers</div>
      <div className="flex flex-col gap-2">
        {[
          {
            name: 'Coinbase Pay',
            icon: <CoinbaseIcon className="size-8" />,
            price: coinbaseAmountUSD,
          },
          // {
          //   name: 'Stripe',
          //   icon: <StripeIcon className="size-8" />,
          //   link: '/buy/stripe',
          //   price: stripeAmountUSD,
          // },
          // {
          //   name: 'Robinhood',
          //   icon: <RobinhoodIcon className="size-8" />,
          //   link: '/buy/robinhood',
          //   price: robinhoodAmountUSD,
          // },
          // {
          //   name: 'Moonpay',
          //   icon: <MoonpayIcon className="size-8" />,
          //   link: '/buy/moonpay',
          //   price: moonpayAmountUSD,
          // },
        ].map((provider) => (
          <div
            className="bg-dark-900 flex w-full cursor-pointer items-center justify-between rounded-lg p-3"
            key={provider.name}
            onClick={handleProviderClick(provider.name)}
          >
            <div className="flex items-center gap-2">
              {provider.icon}
              <div className="flex flex-col gap-0">
                <div className="text-sm">{provider.name}</div>
                {lowestPrice === provider.price.amount && (
                  <div className="text-xs text-green-500">Best Price</div>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end">
              <DisplayNumber
                amount={amount}
                suffix=" SOL"
                className="text-sm"
              />
              {provider.price.error ? (
                <div className="text-xs text-red-500">
                  Failed to fetch price
                </div>
              ) : (
                <DisplayNumber
                  amount={provider.price.amount}
                  prefix={'≈ $'}
                  className="text-xs text-slate-500"
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProviderList;
