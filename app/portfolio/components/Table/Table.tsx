import { PerpsTableProvider } from '@/components/TradingTables/context/PerpsTradingTablesContext';
import {
  PerpsTradingTablesSource,
  TradingTablesTabs,
} from '@/components/TradingTables/context/types';
import PerpsTradingTables from '@/components/TradingTables/PerpsTradingTables';
import { useActiveWallet } from '@/context/wallet';
import { atom, useAtom } from 'jotai';

export const portfolioPerpsTableTabAtom = atom<TradingTablesTabs>(
  TradingTablesTabs.Positions,
);

const Table = () => {
  const { wallet } = useActiveWallet();
  const [activePerpsTableTab, setActivePerpsTableTab] = useAtom(
    portfolioPerpsTableTabAtom,
  );

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <PerpsTableProvider
        source={PerpsTradingTablesSource.Portfolio}
        activeTab={activePerpsTableTab}
        setActiveTab={setActivePerpsTableTab}
        walletAddress={wallet?.ethereumAddress}
      >
        <PerpsTradingTables className="h-full min-h-[400px] flex-1" />
      </PerpsTableProvider>
    </div>
  );
};

export default Table;
