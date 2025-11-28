import { FC, useCallback, useContext, useState } from 'react';
import TradingTable from './components/TradingTable';
import { ViewAllModal } from './components/ViewAllModal';
import { CashTradingTablesContext } from './context/CashTablesContext';
import { TradingTablesTabs } from './context/types';
import { useExportCSV } from './hooks/useExportCsv';

const CashTables: FC<{
  className?: string;
}> = ({ className }) => {
  const [isViewAllModalOpen, setIsViewAllModalOpen] = useState(false);
  const {
    activeTab,
    setActiveTab,
    columns,
    data,
    loading,
    error,
    onMouseLeave,
    onMouseEnter,
  } = useContext(CashTradingTablesContext);

  const { exportToCSV } = useExportCSV({
    filenamePrefix: activeTab.replace(/\s+/g, '_'),
    includeTimestamp: true,
  });
  const handleExport = useCallback(() => {
    exportToCSV(data, columns);
  }, [exportToCSV, data, columns]);

  return (
    <>
      <TradingTable
        tabList={[TradingTablesTabs.Positions, TradingTablesTabs.Activity]}
        activeTab={activeTab}
        setActiveTab={(tab) => setActiveTab(tab as TradingTablesTabs)}
        data={data}
        loading={loading}
        error={error}
        columns={columns}
        className={className}
        onMouseLeave={onMouseLeave}
        onMouseEnter={onMouseEnter}
        isVirtualList={activeTab === TradingTablesTabs.Holders}
      />
      <ViewAllModal
        isOpen={isViewAllModalOpen}
        onOpenChange={setIsViewAllModalOpen}
        data={data}
        error={error}
        onExport={handleExport}
        loading={loading}
        columns={columns}
        activeTab={activeTab}
      />
    </>
  );
};

export default CashTables;
