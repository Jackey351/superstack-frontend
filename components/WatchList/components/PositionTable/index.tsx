import { FC } from 'react';
import DataTable from '../DataTable';
import { useIsMobile } from '@/hooks/use-mobile';
import { useDataSource } from './useDataSource';
import { PositionItem, useColumns } from './useColumns';
import { TokenChain } from '@/services/OrderService/types';

const PositionsTable: FC<{
  setIsOpen: (isOpen: boolean) => void;
  isPerps: boolean;
}> = ({ setIsOpen, isPerps }) => {
  const isMobile = useIsMobile();
  const { positions } = useDataSource();
  const filteredPositions = positions.filter((position) =>
    isPerps
      ? [TokenChain.HyperPerps, TokenChain.LighterPerps].includes(
          position.orderMethod,
        )
      : ![TokenChain.HyperPerps, TokenChain.LighterPerps].includes(
          position.orderMethod,
        ),
  );
  const columns = useColumns(filteredPositions, isPerps);

  if (filteredPositions.length === 0) {
    return null;
  }

  return (
    <DataTable
      columns={columns}
      data={filteredPositions}
      onRowClick={(row: PositionItem) => {
        row.onClick();
        if (isMobile) {
          setIsOpen(false);
        }
      }}
      gridClassName="grid-cols-[40%_35%_25%]"
      className="flex-[0_1_auto]"
    />
  );
};

export default PositionsTable;
