import { FC } from 'react';
import DataTable from '../DataTable';
import { useIsMobile } from '@/hooks/use-mobile';
import { useDataSource } from './useDataSource';
import { OpenOrderItem, useColumns } from './useColumns';
import { TokenChain } from '@/services/OrderService/types';

const OpenOrdersTable: FC<{
  setIsOpen: (isOpen: boolean) => void;
  isPerps: boolean;
}> = ({ setIsOpen, isPerps }) => {
  const isMobile = useIsMobile();
  const { openOrders } = useDataSource();
  const filteredOpenOrders = openOrders.filter((order) =>
    isPerps
      ? [TokenChain.HyperPerps, TokenChain.LighterPerps].includes(
          order.orderMethod,
        )
      : ![TokenChain.HyperPerps, TokenChain.LighterPerps].includes(
          order.orderMethod,
        ),
  );
  const columns = useColumns(filteredOpenOrders, isPerps);

  if (filteredOpenOrders.length === 0) {
    return null;
  }

  return (
    <DataTable
      columns={columns}
      data={filteredOpenOrders}
      onRowClick={(row: OpenOrderItem) => {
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

export default OpenOrdersTable;
