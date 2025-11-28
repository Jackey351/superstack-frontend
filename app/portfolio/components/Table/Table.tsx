import { PerpsTableProvider } from '@/components/TradingTables/context/PerpsTradingTablesContext';
import { SpotTableProvider } from '@/components/TradingTables/context/SpotTradingTablesContext';
import {
  PerpsTradingTablesSource,
  TradingTablesTabs,
} from '@/components/TradingTables/context/types';
import { UserVaultsTableProvider } from '@/components/TradingTables/context/UserVaultsTradingTablesContext';
import PerpsTradingTables from '@/components/TradingTables/PerpsTradingTables';
import SpotTradingTables from '@/components/TradingTables/SpotTradingTables';
import { UserVaultsTables } from '@/components/TradingTables/UserVaultsTables';
import { useActiveWallet } from '@/context/wallet';
import { atom, useAtom } from 'jotai';
import { FC } from 'react';
import { PortfolioTab } from '../../types';

export const portfolioPerpsTableTabAtom = atom<TradingTablesTabs>(
  TradingTablesTabs.Positions,
);

const portfolioSpotTableTabAtom = atom<TradingTablesTabs>(
  TradingTablesTabs.Balance,
);

const portfolioUserVaultsTableTabAtom = atom<TradingTablesTabs>(
  TradingTablesTabs.VaultPositions,
);
const Table: FC<{
  type: PortfolioTab;
}> = ({ type }) => {
  const [activeSpotTableTab, setActiveSpotTableTab] = useAtom(
    portfolioSpotTableTabAtom,
  );
  const { wallet } = useActiveWallet();
  const [activePerpsTableTab, setActivePerpsTableTab] = useAtom(
    portfolioPerpsTableTabAtom,
  );
  const [activeUserVaultsTableTab, setActiveUserVaultsTableTab] = useAtom(
    portfolioUserVaultsTableTabAtom,
  );

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {type === 'spot' && (
        <SpotTableProvider
          isHyperCore={false}
          activeTab={activeSpotTableTab}
          setActiveTab={setActiveSpotTableTab}
        >
          <SpotTradingTables className="h-full min-h-[400px] flex-1" />
        </SpotTableProvider>
      )}
      {type === 'perps' && (
        <PerpsTableProvider
          source={PerpsTradingTablesSource.Portfolio}
          activeTab={activePerpsTableTab}
          setActiveTab={setActivePerpsTableTab}
          walletAddress={wallet?.ethereumAddress}
        >
          <PerpsTradingTables className="h-full min-h-[400px] flex-1" />
        </PerpsTableProvider>
      )}
      {type === 'vaults' && (
        <UserVaultsTableProvider
          activeTab={activeUserVaultsTableTab}
          setActiveTab={setActiveUserVaultsTableTab}
        >
          <UserVaultsTables className="h-full min-h-[400px] flex-1" />
        </UserVaultsTableProvider>
      )}
    </div>
  );
};

export default Table;
