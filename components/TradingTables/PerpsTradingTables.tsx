import { FC, useCallback, useContext, useMemo, useState } from 'react';
import { PerpsTradingTablesContext } from './context/PerpsTradingTablesContext';
import TradingTable from './components/TradingTable';
import { PerpsTradingTablesSource, TradingTablesTabs } from './context/types';
import TableHeaderExtraContent from './components/TableHeaderExtraContent';
import { ViewAllModal } from './components/ViewAllModal';
import { useExportCSV } from './hooks/useExportCsv';
import { useTranslations } from 'next-intl';
import { isHyperliquidTestnet } from '@/constants';
import { useIsMobile } from '@/hooks/use-mobile';

const PerpsTradingTables: FC<{
  className?: string;
  useVirtualList?: boolean;
  useOuterScroll?: boolean;
}> = ({ className, useVirtualList, useOuterScroll }) => {
  const t = useTranslations();
  const [isViewAllModalOpen, setIsViewAllModalOpen] = useState(false);
  const {
    source,
    walletAddress,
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
    onRowClick,
    selectedRowIds,
    setSelectedRowIds,
  } = useContext(PerpsTradingTablesContext);
  const { exportToCSV } = useExportCSV({
    filenamePrefix: activeTab.replace(/\s+/g, '_'),
    includeTimestamp: true,
  });
  const handleExport = useCallback(() => {
    exportToCSV(data, columns);
  }, [exportToCSV, data, columns]);
  const renderTabContent = useCallback(
    (tab: string) => {
      switch (tab) {
        case TradingTablesTabs.Holders:
          return `${t('Holders')}`;
        case TradingTablesTabs.Positions:
          return `${t('Positions')} (${positionsCount})`;
        case TradingTablesTabs.OpenOrders:
          return `${t('Open Orders')} (${openOrdersCount})`;
        case TradingTablesTabs.TWAP:
          return `${t('TWAP')} (${twapCount})`;
        case TradingTablesTabs.VaultHistory:
          return t('Deposits / Withdrawals');
        default:
          return t(tab);
      }
    },
    [openOrdersCount, positionsCount, t, twapCount],
  );

  const isMobile = useIsMobile();

  // Tabs that support row selection
  const supportsRowSelection = useMemo(() => {
    return [
      TradingTablesTabs.Positions,
      TradingTablesTabs.OpenOrders,
      TradingTablesTabs.TWAP,
    ].includes(activeTab);
  }, [activeTab]);

  const tabList = useMemo(() => {
    switch (source) {
      case PerpsTradingTablesSource.SpotTradingPage: {
        return [
          TradingTablesTabs.Trades,
          TradingTablesTabs.Balance,
          TradingTablesTabs.Positions,
          TradingTablesTabs.OpenOrders,
          TradingTablesTabs.TWAP,
          TradingTablesTabs.TradeHistory,
          TradingTablesTabs.PositionHistory,
          TradingTablesTabs.OrderHistory,
          TradingTablesTabs.FundingHistory,
          TradingTablesTabs.Activity,
        ];
      }
      case PerpsTradingTablesSource.TradingPage: {
        return [
          TradingTablesTabs.Trades,
          TradingTablesTabs.Holders,
          TradingTablesTabs.Balance,
          TradingTablesTabs.Positions,
          TradingTablesTabs.OpenOrders,
          TradingTablesTabs.TWAP,
          TradingTablesTabs.TradeHistory,
          TradingTablesTabs.PositionHistory,
          TradingTablesTabs.OrderHistory,
          TradingTablesTabs.FundingHistory,
          TradingTablesTabs.Activity,
        ].filter(Boolean) as TradingTablesTabs[];
      }
      case PerpsTradingTablesSource.VaultDetail: {
        const isTestnet = isHyperliquidTestnet();
        if (
          (isTestnet &&
            [
              '0x1719884eb866cb12b2287399b15f7db5e7d775ea',
              '0xa15099a30bbf2e68942d6f4c43d70d04faeab0a0',
            ].includes(walletAddress ?? '')) ||
          (!isTestnet &&
            [
              '0xdfc24b077bc1425ad1dea75bcb6f8158e10df303',
              '0x63c621a33714ec48660e32f2374895c8026a3a00',
            ].includes(walletAddress ?? ''))
        ) {
          return [
            TradingTablesTabs.Positions,
            TradingTablesTabs.OpenOrders,
            TradingTablesTabs.TWAP,
            TradingTablesTabs.TradeHistory,
            TradingTablesTabs.OrderHistory,
            TradingTablesTabs.FundingHistory,
            TradingTablesTabs.VaultHistory,
            TradingTablesTabs.VaultDepositors,
          ];
        }
        return [
          TradingTablesTabs.Positions,
          TradingTablesTabs.TradeHistory,
          TradingTablesTabs.FundingHistory,
          TradingTablesTabs.VaultHistory,
          TradingTablesTabs.VaultDepositors,
        ];
      }
      case PerpsTradingTablesSource.Portfolio: {
        return [
          TradingTablesTabs.Balance,
          TradingTablesTabs.Positions,
          TradingTablesTabs.OpenOrders,
          TradingTablesTabs.TWAP,
          TradingTablesTabs.TradeHistory,
          TradingTablesTabs.PositionHistory,
          TradingTablesTabs.OrderHistory,
          TradingTablesTabs.FundingHistory,
          TradingTablesTabs.Activity,
        ].filter(Boolean) as TradingTablesTabs[];
      }
      default:
        return [];
    }
  }, [source, walletAddress]);

  return (
    <>
      <TradingTable
        tabList={tabList}
        renderTabContent={renderTabContent}
        activeTab={activeTab}
        setActiveTab={(tab) => setActiveTab(tab as TradingTablesTabs)}
        data={
          [
            TradingTablesTabs.TradeHistory,
            TradingTablesTabs.OrderHistory,
            TradingTablesTabs.FundingHistory,
            TradingTablesTabs.Activity,
          ].includes(activeTab)
            ? data.slice(0, 30)
            : data
        }
        loading={loading}
        error={error}
        columns={columns}
        className={className}
        onMouseLeave={onMouseLeave}
        onMouseEnter={onMouseEnter}
        onRowClick={onRowClick}
        selectedRowIds={supportsRowSelection ? selectedRowIds : undefined}
        setSelectedRowIds={supportsRowSelection ? setSelectedRowIds : undefined}
        extraContent={
          <TableHeaderExtraContent
            onExport={handleExport}
            onViewAllChange={setIsViewAllModalOpen}
            data={data}
            context={PerpsTradingTablesContext}
          />
        }
        useOuterScroll={useOuterScroll}
        isVirtualList={
          useVirtualList ||
          activeTab === TradingTablesTabs.Holders ||
          (!isMobile && activeTab === TradingTablesTabs.FundingHistory)
        }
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
        renderTabContent={renderTabContent}
      />
    </>
  );
};

export default PerpsTradingTables;
