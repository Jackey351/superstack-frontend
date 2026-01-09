import { FC } from 'react';
import TradingTable from './components/TradingTable';
import { TradingTablesTabs } from './context/types';
import { useCreditTablesContext } from './context/CrossMarginTablesContext';

export const CreditTables: FC<{
  className?: string;
}> = ({ className }) => {
  const { activeTab, setActiveTab, data, loading, error, columns } =
    useCreditTablesContext();

  return (
    <>
      <TradingTable
        tabList={[
          TradingTablesTabs.Positions,
          TradingTablesTabs.PositionHistory,
          TradingTablesTabs.OrderHistory,
        ]}
        activeTab={activeTab}
        setActiveTab={(tab) => setActiveTab(tab as TradingTablesTabs)}
        data={data}
        loading={loading}
        error={error}
        columns={columns}
        rowHeightClassName={
          activeTab !== TradingTablesTabs.Positions ? 'h-11' : 'h-[60px]'
        }
        hideHeader={activeTab === TradingTablesTabs.Positions}
        disableHover={activeTab === TradingTablesTabs.Positions}
        disableAlternatingBg={activeTab === TradingTablesTabs.Positions}
        className={className}
      />
    </>
  );
};
