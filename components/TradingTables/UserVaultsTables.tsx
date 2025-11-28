import { useTranslations } from 'next-intl';
import { FC, useCallback } from 'react';
import TradingTable from './components/TradingTable';
import { TradingTablesTabs } from './context/types';
import { useUserVaultsTradingTablesContext } from './context/UserVaultsTradingTablesContext';

export const UserVaultsTables: FC<{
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
  } = useUserVaultsTradingTablesContext();

  const renderTabContent = useCallback(
    (tab: string) => {
      switch (tab) {
        case TradingTablesTabs.VaultPositions:
          return `${t('Positions')} (${positionsCount})`;
        case TradingTablesTabs.VaultHistory:
          return t('Deposits / Withdrawals');
        default:
          return t(tab);
      }
    },
    [positionsCount, t],
  );

  return (
    <>
      <TradingTable
        tabList={[
          TradingTablesTabs.VaultPositions,
          TradingTablesTabs.VaultHistory,
        ]}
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
