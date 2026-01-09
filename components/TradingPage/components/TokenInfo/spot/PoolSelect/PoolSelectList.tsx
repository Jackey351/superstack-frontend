import { useSpotMetaData } from '@/components/TradingPage/store/spot';
import { cn } from '@/lib/utils';
import numeral from 'numeral';
import { FC } from 'react';
import AddressCol from './AddressCol';
import PriceCol from './PriceCol';
import TokenInfo from './TokenInfo';
import { usePoolSelectData } from './usePoolSelectData';

const PoolSelectList: FC<{
  setIsOpen: (isOpen: boolean) => void;
}> = ({ setIsOpen }) => {
  const { data, handleRowClick } = usePoolSelectData(setIsOpen);
  const { spotMetaData } = useSpotMetaData();

  return (
    <div className="relative h-full overflow-y-auto pb-10">
      {data.map((row, index) => (
        <div
          className={cn(
            'border-white-200 flex min-h-25 flex-col items-center gap-2 border-b px-3 py-3',
            {
              'bg-white-200': true,
            },
          )}
          key={index}
          onClick={handleRowClick()}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <TokenInfo
              tokenData={spotMetaData!}
              poolData={row}
              showAddToWatchlist={false}
            />
            <PriceCol
              priceUsd={row.priceUsd}
              priceChange24h={row.priceChange}
            />
          </div>
          <div className="flex w-full items-center justify-start gap-2 overflow-x-auto whitespace-nowrap">
            {[
              {
                label: 'LIQ',
                value: numeral(row.liquidityUsd).format('$0,0a'),
              },
              {
                label: 'VOL',
                value: numeral(row.volumeUsd).format('$0,0a'),
              },
              {
                label: '',
                value: (
                  <AddressCol
                    tokenMint={row.address}
                    isDefault={row.isDefault}
                  />
                ),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white-200 border-white-100 flex h-7 flex-[0_0_fit-content] items-center gap-1 rounded-md border px-2"
              >
                <div className="text-xs text-slate-500">{item.label}</div>
                <div className="font-mono text-xs">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default PoolSelectList;
