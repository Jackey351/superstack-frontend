import React, { FC } from 'react';
import numbro from 'numbro';
import { AccountToken } from '../../ActiveWallet/context/useAccountTokenList';
import { SOLANA_MINT } from '@/constants';

const Fee: FC<{
  swapButtonDisabled: boolean;
  payToken: AccountToken | null;
  receiveToken: AccountToken | null;
}> = ({ payToken, receiveToken, swapButtonDisabled }) => {
  if (!payToken || !receiveToken) return null;

  return (
    <div className="mt-3 flex flex-col gap-2">
      {[
        {
          label: 'Price',
          value: `1 SOL ≈ ${numbro(
            payToken.address === SOLANA_MINT
              ? payToken.usdPrice
              : receiveToken.usdPrice,
          )
            .divide(
              payToken.address === SOLANA_MINT
                ? receiveToken.usdPrice
                : payToken.usdPrice,
            )
            .format({
              mantissa: 2,
              thousandSeparated: true,
            })} ${receiveToken.address === SOLANA_MINT ? payToken.symbol : receiveToken.symbol}`,
          visible: !!payToken && !!receiveToken && !swapButtonDisabled,
        },
        // {
        //   label: 'Fee',
        //   value: <span className="text-green-500">N/A</span>,
        // },
        // {
        //   label: 'Price Impact',
        //   value: <span className="text-green-500">N/A</span>,
        // },
        // {
        //   label: 'Slippage Tolerance',
        //   value: <span className="text-green-500">N/A</span>,
        // },
        {
          label: 'Route',
          value: 'Jupiter',
          visible: !swapButtonDisabled,
        },
      ]
        .filter((item) => item.visible)
        .map((item, index) => (
          <div
            className="flex flex-row items-center justify-between gap-2 text-xs"
            key={index}
          >
            <span className="text-slate-500">{item.label}</span>
            <span className="">{item.value}</span>
          </div>
        ))}
    </div>
  );
};

export default Fee;
