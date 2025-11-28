import { useTranslations } from 'next-intl';
import { FC, useCallback } from 'react';
import TradingTable from './components/TradingTable';
import { TradingTablesTabs } from './context/types';
import { useHyperbeatVaultTablesContext } from './context/HyperbeatVaultTablesContext';

export const HyperbeatVaultTables: FC<{
  className?: string;
}> = ({ className }) => {
  const t = useTranslations();
  const {
    positionsCount,
    activeTab,
    setActiveTab,
    data,
    loading,
    error,
    columns,
  } = useHyperbeatVaultTablesContext();

  const renderTabContent = useCallback(
    (tab: string) => {
      switch (tab) {
        case TradingTablesTabs.Positions:
          return `${t('Positions')} (${positionsCount})`;
        case TradingTablesTabs.Activity:
          return t('History');
        default:
          return t(tab);
      }
    },
    [positionsCount, t],
  );

  return (
    <>
      <TradingTable
        tabList={[TradingTablesTabs.Positions, TradingTablesTabs.Activity]}
        renderTabContent={renderTabContent}
        activeTab={activeTab}
        setActiveTab={(tab) => setActiveTab(tab as TradingTablesTabs)}
        data={data}
        loading={loading}
        error={error}
        columns={columns}
        className={className}
      />
    </>
  );
};
