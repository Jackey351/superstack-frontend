/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import React, { FC } from 'react';
import { useSubAccountTransferContext } from '../context';
import { SubAccountTransferStep } from '../context/types';
import { cn } from '@/lib/utils';
import numbro from 'numbro';
import TokenIcon from '@/components/ActiveWallet/components/TokenIcon';

const SelectToken: FC = () => {
  const { setCurrentStep, setSelectedToken, availableTokenList } =
    useSubAccountTransferContext();
  return (
    <div className="flex h-[400px] w-full flex-1 flex-col overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="mt-2 flex cursor-pointer flex-col items-center gap-0 overflow-y-auto">
          {availableTokenList.map((token) => (
            <div
              key={token.id}
              className={cn(
                'hover:bg-white-200 flex w-full shrink-0 cursor-pointer items-center justify-between gap-2 overflow-hidden px-4 py-2.5 transition-colors duration-200',
              )}
              onClick={() => {
                setSelectedToken(token);
                setCurrentStep(SubAccountTransferStep.Start);
              }}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                {/* <img src={token.imageUrl} className="size-8 rounded-full" /> */}
                <TokenIcon
                  token={token}
                  // subAvatarClassName={subAvatarClassName}
                />

                <div className="flex w-full flex-col justify-between overflow-hidden">
                  <div className="overflow-hidden text-ellipsis whitespace-nowrap">
                    {token.name}
                  </div>
                  <span className="overflow-hidden text-sm text-ellipsis whitespace-nowrap text-slate-500">
                    {numbro(token.amountNative).format({
                      trimMantissa: true,
                      thousandSeparated: true,
                    })}{' '}
                    {token.name}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end">
                <span>
                  $
                  {numbro(token.amountUSD).format({
                    mantissa: 2,
                    thousandSeparated: true,
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelectToken;
