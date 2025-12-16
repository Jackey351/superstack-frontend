import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import {
  FillData,
  PositionHistoryItem,
  processPositionHistory,
} from './processPositionHistory';
import { usePerpsFillHistoryDataSource } from './usePerpsFillHistoryDataSource';

export type { PositionHistoryItem };

export interface PositionHistoryItemWithClick extends PositionHistoryItem {
  onClick: () => void;
}

export function usePositionHistoryDataSource({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const router = useRouter();
  const {
    tradeHistoryData,
    isLoading: fillsLoading,
    error: fillsError,
  } = usePerpsFillHistoryDataSource({
    walletAddress,
    vaultChildAddresses,
    enabled,
  });

  // const currentPositions = usePerpsPositionDataSource({ walletAddress });

  return useMemo(() => {
    // Convert tradeHistoryData to FillData format
    const fills: FillData[] = tradeHistoryData;

    // Process fills to get position history
    const processedHistory = processPositionHistory(fills);

    // Add onClick handler to each position
    const positionHistoryData: PositionHistoryItemWithClick[] =
      processedHistory.map((position) => ({
        ...position,
        onClick: () => router.push(`/perps/${position.symbol}`),
      }));

    return {
      positionHistoryData,
      isLoading: fillsLoading,
      error: fillsError,
    };
  }, [tradeHistoryData, fillsLoading, fillsError, router]);
}
