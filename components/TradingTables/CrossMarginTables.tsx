import { FC, useMemo, useState } from 'react';
import TradingTable from './components/TradingTable';
import { useCrossMarginTablesContext } from './context/CrossMarginTablesContext';
import { TradingTablesTabs } from './context/types';
import { CrossMarginViewAllModal } from './components/CrossMarginViewAllModal';
import { ViewAll } from './components/ViewAll';

export const CrossMarginTables: FC<{
  className?: string;
}> = ({ className }) => {
  const { activeTab, setActiveTab, data, loading, error, columns } =
    useCrossMarginTablesContext();
  const [isViewAllModalOpen, setIsViewAllModalOpen] = useState(false);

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
        data={data}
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
      <CrossMarginViewAllModal
        isOpen={isViewAllModalOpen}
        onOpenChange={setIsViewAllModalOpen}
        columns={columns}
        activeTab={activeTab}
      />
    </>
  );
};
