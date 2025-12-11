import { FC } from 'react';
import TradingTable from './components/TradingTable';
import { TradingTablesTabs } from './context/types';
import { useCreditTablesContextV2 } from './context/CreditTablesContextV2';

export const CreditTablesV2: FC<{
  className?: string;
}> = ({ className }) => {
  const { activeTab, setActiveTab, data, loading, error, columns } =
    useCreditTablesContextV2();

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
