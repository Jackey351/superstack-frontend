import { FC } from 'react';
import DataTable from '../DataTable';
import { useIsMobile } from '@/hooks/use-mobile';
import { useDataSource, WatchingTokenItem } from './useDataSource';
import { useColumns } from './useColumns';
import { WatchListType } from '@/api/watchList';

const WatchingTable: FC<{
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  isPerps: boolean;
}> = ({ isOpen, setIsOpen, isPerps }) => {
  const isMobile = useIsMobile();
  const { watchingTokens } = useDataSource({
    enabled: isOpen,
  });
  const filteredWatchingTokens = watchingTokens.filter((token) =>
    isPerps
      ? token.watchType === WatchListType.HyperliquidPerps
      : token.watchType !== WatchListType.HyperliquidPerps,
  );
  const columns = useColumns(filteredWatchingTokens, isPerps);

  if (filteredWatchingTokens.length === 0) {
    return null;
  }

  return (
    <DataTable
      columns={columns}
      data={filteredWatchingTokens}
      onRowClick={(row: WatchingTokenItem) => {
        row.onClick();
        if (isMobile) {
          setIsOpen(false);
        }
      }}
      gridClassName="grid-cols-[3fr_1fr]"
      className="flex-[0_1_auto]"
    />
  );
};

export default WatchingTable;
