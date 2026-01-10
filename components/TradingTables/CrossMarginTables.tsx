import { FC, useMemo, useState } from 'react';
import TradingTable from './components/TradingTable';
import { useCrossMarginTablesContext } from './context/CrossMarginTablesContext';
import { TradingTablesTabs } from './context/types';
import { ViewAllModal } from './components/ViewAllModal';
import { ViewAll } from './components/ViewAll';

const MAX_ROWS = 30;

export const CrossMarginTables: FC<{
  className?: string;
}> = ({ className }) => {
  const { activeTab, setActiveTab, data, loading, error, columns } =
    useCrossMarginTablesContext();
  const [isViewAllModalOpen, setIsViewAllModalOpen] = useState(false);

  const displayData = useMemo(() => {
    if (
      [
        TradingTablesTabs.OrderHistory,
        TradingTablesTabs.InterestHistory,
      ].includes(activeTab)
    ) {
      return data.slice(0, MAX_ROWS);
    }
    return data;
  }, [data, activeTab]);

  const showViewAll = useMemo(() => {
    return (
      [
        TradingTablesTabs.OrderHistory,
        TradingTablesTabs.InterestHistory,
      ].includes(activeTab) && data.length > 0
    );
  }, [activeTab, data.length]);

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
        data={displayData}
        loading={loading}
        error={error}
        columns={columns}
        rowHeightClassName="h-11"
        className={className}
        extraContent={
          showViewAll ? (
            <ViewAll onViewAllChange={setIsViewAllModalOpen} />
          ) : null
        }
      />
      <ViewAllModal
        isOpen={isViewAllModalOpen}
        onOpenChange={setIsViewAllModalOpen}
        data={data}
        columns={columns}
        activeTab={activeTab}
        loading={loading}
        error={error}
        onExport={() => {}}
      />
    </>
  );
};
