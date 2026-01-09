import { FC } from 'react';
import TradingTable from './components/TradingTable';
import { useCrossMarginTablesContext } from './context/CrossMarginTablesContext';
import { TradingTablesTabs } from './context/types';

export const CrossMarginTables: FC<{
  className?: string;
}> = ({ className }) => {
  const { activeTab, setActiveTab, data, loading, error, columns } =
    useCrossMarginTablesContext();

  return (
    <>
      <TradingTable
        tabList={[
          TradingTablesTabs.Collateral,
          TradingTablesTabs.OrderHistory,
          TradingTablesTabs.InterestHistory,
        ]}
        activeTab={activeTab}
        setActiveTab={(tab) => setActiveTab(tab as TradingTablesTabs)}
        data={data}
        loading={loading}
        error={error}
        columns={columns}
        rowHeightClassName="h-11"
        className={className}
      />
    </>
  );
};
