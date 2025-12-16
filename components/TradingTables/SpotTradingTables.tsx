import { FC, useCallback, useContext, useMemo, useState } from 'react';
import TradingTable from './components/TradingTable';
import { TradingTablesTabs } from './context/types';
import TableHeaderExtraContent from './components/TableHeaderExtraContent';
import { ViewAllModal } from './components/ViewAllModal';
import { useExportCSV } from './hooks/useExportCsv';
import { useTranslations } from 'next-intl';
import { SpotTradingTablesContext } from './context/SpotTradingTablesContext';

const SpotTradingTables: FC<{
  className?: string;
  isHyperCore?: boolean;
  isTradingPage?: boolean;
}> = ({ className, isHyperCore, isTradingPage }) => {
  const t = useTranslations();
  const [isViewAllModalOpen, setIsViewAllModalOpen] = useState(false);
  const {
    activeTab,
    setActiveTab,
    columns,
    data,
    loading,
    error,
    positionsCount,
    openOrdersCount,
    twapCount,
    onMouseLeave,
    onMouseEnter,
    selectedRowIds,
    setSelectedRowIds,
  } = useContext(SpotTradingTablesContext);

  // Tabs that support row selection
  const supportsRowSelection = useMemo(() => {
    return [
      TradingTablesTabs.Balance,
      TradingTablesTabs.OpenOrders,
      TradingTablesTabs.TWAP,
    ].includes(activeTab);
  }, [activeTab]);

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
        tabList={
          isTradingPage
            ? ([
                TradingTablesTabs.Trades,
                TradingTablesTabs.Balance,
                TradingTablesTabs.OpenOrders,
                isHyperCore && TradingTablesTabs.TWAP,
                TradingTablesTabs.OrderHistory,
                TradingTablesTabs.TradeHistory,
                // TradingTablesTabs.Holders,
                // TradingTablesTabs.TopTraders,
              ].filter(Boolean) as TradingTablesTabs[])
            : [
                TradingTablesTabs.Balance,
                TradingTablesTabs.OpenOrders,
                TradingTablesTabs.OrderHistory,
                TradingTablesTabs.TradeHistory,
                TradingTablesTabs.Activity,
              ]
        }
        renderTabContent={(tab) => {
          switch (tab) {
            case TradingTablesTabs.Holders:
              return `${t('Holders')}`;
            case TradingTablesTabs.Positions:
              return `${t('Positions')} (${positionsCount})`;
            case TradingTablesTabs.Balance:
              return `${t('Balance')}`;
            case TradingTablesTabs.OpenOrders:
              return `${t('Open Orders')} (${openOrdersCount})`;
            case TradingTablesTabs.TWAP:
              return `${t('TWAP')} (${twapCount})`;
            default:
              return t(tab);
          }
        }}
        activeTab={activeTab}
        setActiveTab={(tab) => setActiveTab(tab as TradingTablesTabs)}
        data={data}
        loading={loading}
        error={error}
        columns={columns}
        className={className}
        onMouseLeave={onMouseLeave}
        onMouseEnter={onMouseEnter}
        selectedRowIds={supportsRowSelection ? selectedRowIds : undefined}
        setSelectedRowIds={supportsRowSelection ? setSelectedRowIds : undefined}
        extraContent={
          <TableHeaderExtraContent
            onExport={handleExport}
            onViewAllChange={setIsViewAllModalOpen}
            data={data}
            context={SpotTradingTablesContext}
          />
        }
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

export default SpotTradingTables;
