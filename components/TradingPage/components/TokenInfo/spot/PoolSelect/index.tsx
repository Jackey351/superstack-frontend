import HyperliquidIcon from '@/components/HyperliquidIcon';
import { Button } from '@/components/ui/button';
import { ChevronDownIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import PoolSelectModal from './PoolSelectModal';

const PoolSelect = () => {
  const t = useTranslations();

  return (
    <PoolSelectModal
      trigger={
        <Button
          variant="secondary"
          className="h-8 cursor-pointer gap-1 pr-1! pl-2!"
        >
          <span className="relative mr-1 flex items-center">
            <HyperliquidIcon className="bg-dark-600 size-4 rounded-full" />
          </span>
          <span className="text-sm">{t('Hyperliquid')}</span>
          <ChevronDownIcon className="size-4 text-slate-500" />
        </Button>
      }
    />
  );
};

export default PoolSelect;
