import {
  useSelectedPool,
  useSpotMetaData,
} from '@/components/TradingPage/store/spot';
import { Button } from '@/components/ui/button';
import { ChevronDownIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import PoolSelectModal from './PoolSelectModal';
import HyperliquidIcon from '@/components/HyperliquidIcon';

const PoolSelect = () => {
  const t = useTranslations();
  const { selectedPoolData } = useSpotMetaData();
  const { selectedPool } = useSelectedPool();

  return (
    <PoolSelectModal
      trigger={
        <Button
          variant="secondary"
          className="h-8 cursor-pointer gap-1 rounded-md pr-1! pl-2!"
        >
          {/* <span className="relative mr-1 flex items-center">
            {selectedPool ? (
              <DexIcon
                dex={selectedPoolData?.dex}
                className="bg-dark-600 left-2 size-4 rounded-full"
              />
            ) : (
              <div className="flex">
                <Image
                  src={Favicon}
                  alt="Favicon"
                  className="bg-dark-600 size-4 rounded-full"
                />
              </div>
            )}
          </span> */}
          <span className="relative mr-1 flex items-center">
            <HyperliquidIcon className="bg-dark-600 size-4 rounded-full" />
          </span>
          <span className="text-sm">
            {selectedPool
              ? selectedPoolData?.dex
                ? selectedPoolData.dex.charAt(0).toUpperCase() +
                  selectedPoolData.dex.slice(1)
                : ''
              : t('Hyperliquid')}
          </span>
          <ChevronDownIcon className="size-4 text-slate-500" />
        </Button>
      }
    />
  );
};

export default PoolSelect;
