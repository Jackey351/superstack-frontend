'use client';

import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

export const ViewAll = ({
  onViewAllChange,
  onExport,
}: {
  onViewAllChange: (open: boolean) => void;
  onExport?: () => void;
}) => {
  const t = useTranslations();
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="blue"
        className="h-6 px-2 text-xs"
        onClick={() => onViewAllChange(true)}
      >
        {t('View_all')}
      </Button>
      {onExport && (
        <Button variant="blue" className="h-6 px-2 text-xs" onClick={onExport}>
          {t('Export_as_CSV')}
        </Button>
      )}
    </div>
  );
};
