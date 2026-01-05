import { FC, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import TradingTable from './components/TradingTable';
import { TradingTablesTabs } from './context/types';
import { useCreditTablesContextV2 } from './context/CreditTablesContextV2';

// Map coin symbols to HyperCore pairNames
const COIN_TO_PAIR_NAME: Record<string, string> = {
  BTC: 'UBTC_USDC',
  ETH: 'UETH_USDC',
  SOL: 'USOL_USDC',
  HYPE: 'HYPE_USDC',
};

export const CreditTablesV2: FC<{
  className?: string;
}> = ({ className }) => {
  const router = useRouter();
  const { activeTab, setActiveTab, data, loading, error, columns } =
    useCreditTablesContextV2();

  const handleRowClick = useCallback(
    (row: { coin: string }) => {
      if (activeTab !== TradingTablesTabs.Collateral) return;
      const pairName = COIN_TO_PAIR_NAME[row.coin];
      if (pairName) {
        router.push(`/hypercore/${pairName}`);
      }
    },
    [activeTab, router],
  );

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
        onRowClick={
          activeTab === TradingTablesTabs.Collateral
            ? handleRowClick
            : undefined
        }
      />
    </>
  );
};
