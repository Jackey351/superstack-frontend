import dynamic from 'next/dynamic';
import { createContext, useContext, useState, ReactNode } from 'react';
import { requestMoonpaySignature } from '@/api/buyToken';

const MoonPayBuyWidget = dynamic(
  () => import('@moonpay/moonpay-react').then((mod) => mod.MoonPayBuyWidget),
  { ssr: false },
);

type MoonPayContextType = {
  setIsVisible: (isVisible: boolean) => void;
  isVisible: boolean;
  setWalletAddress: (walletAddress: string) => void;
  setBaseCurrencyAmount: (baseCurrencyAmount: string) => void;
};

const MoonPayContext = createContext<MoonPayContextType>({
  setIsVisible: () => {},
  setWalletAddress: () => {},
  setBaseCurrencyAmount: () => {},
  isVisible: false,
});

export const MoonPayProviderWrapper = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [baseCurrencyAmount, setBaseCurrencyAmount] = useState('');
  const handleGetSignature = async (url: string): Promise<string> => {
    try {
      const res = await requestMoonpaySignature(url);
      return res.signature;
    } catch (error) {
      console.error(error);
      return '';
    }
  };
  return (
    <MoonPayContext.Provider
      value={{
        setWalletAddress,
        setBaseCurrencyAmount,
        setIsVisible,
        isVisible,
      }}
    >
      <MoonPayBuyWidget
        baseCurrencyCode={'usd'}
        baseCurrencyAmount={baseCurrencyAmount}
        currencyCode={'usdc_sol'}
        defaultCurrencyCode={'usdc_sol'}
        lockAmount="true"
        onLogin={async () => console.log('Customer logged in!')}
        walletAddress={walletAddress}
        onUrlSignatureRequested={handleGetSignature}
        variant="overlay"
        visible={isVisible}
        className="pointer-events-auto"
      />
      {children}
    </MoonPayContext.Provider>
  );
};

export const useMoonPay = () => useContext(MoonPayContext);
