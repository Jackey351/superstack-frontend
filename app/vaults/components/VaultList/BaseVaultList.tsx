import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import React, { FC } from 'react';
import VaultBaseCard from '../VaultBaseCard';
import { useBaseVaultsData } from '../../hooks/useBaseVaultsData';

const BaseVaultList: FC<{ className?: string }> = ({ className }) => {
  const isMobile = useIsMobile();
  const { baseVaultsData } = useBaseVaultsData();

  return (
    <div
      className={cn(
        'grid w-full gap-5',
        'pt-5',
        isMobile ? 'grid-cols-1' : 'grid-cols-3',
        className,
      )}
    >
      {baseVaultsData.map((item) => (
        <VaultBaseCard key={item.name} {...item} className="h-[148px]" />
      ))}
    </div>
  );
};

export default BaseVaultList;
