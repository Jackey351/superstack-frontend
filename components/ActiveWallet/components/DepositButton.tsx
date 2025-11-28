import React, { FC } from 'react';
import DepositModal from '@/components/DepositModal';

import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { useIsExported } from '@/context/exported';

const DepositButton: FC = () => {
  const [isExported] = useIsExported();
  const t = useTranslations();

  if (isExported) {
    return null;
  }

  return (
    <DepositModal
      trigger={
        <Button className="h-9 rounded-md px-2.5 text-[15px] font-medium md:h-8">
          {t('Deposit')}
        </Button>
      }
    />
  );
};

export default React.memo(DepositButton);
