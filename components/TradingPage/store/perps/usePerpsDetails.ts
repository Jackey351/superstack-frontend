import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useEffect, useState } from 'react';

export const usePerpsDetails = () => {
  const [perpsDetails, setPerpsDetails] = useState<{
    totalCollateral?: string;
    freeCollateral?: string;
    maxLeverage?: number;
    marginFraction: number;
    maintenanceMarginReq: number;
    unrealizedPnl: number;
    crossAccountLeverage: number;
  }>({
    totalCollateral: '0',
    freeCollateral: '0',
    maxLeverage: 0,
    marginFraction: 0,
    maintenanceMarginReq: 0,
    unrealizedPnl: 0,
    crossAccountLeverage: 0,
  });
  const { hyperliquidAccountInfo } = useHyperliquidAccountInfo();

  useEffect(() => {
    const accountValue = Number(
      hyperliquidAccountInfo?.marginSummary?.accountValue ?? 0,
    );
    const totalPositionValue = (
      hyperliquidAccountInfo?.assetPositions ?? []
    ).reduce((acc, curr) => acc + Number(curr.position.positionValue ?? 0), 0);

    setPerpsDetails({
      totalCollateral: hyperliquidAccountInfo?.marginSummary?.accountValue,
      freeCollateral: hyperliquidAccountInfo?.withdrawable,
      maxLeverage:
        hyperliquidAccountInfo?.assetPositions?.[0]?.position?.maxLeverage ?? 0,
      marginFraction:
        accountValue === 0
          ? 0
          : Number(hyperliquidAccountInfo?.crossMaintenanceMarginUsed ?? 0) /
            accountValue,
      maintenanceMarginReq: Number(
        hyperliquidAccountInfo?.crossMaintenanceMarginUsed ?? 0,
      ),
      unrealizedPnl: (hyperliquidAccountInfo?.assetPositions ?? []).reduce(
        (acc, curr) => acc + Number(curr.position.unrealizedPnl ?? 0),
        0,
      ),
      crossAccountLeverage:
        accountValue === 0 ? 0 : totalPositionValue / accountValue,
    });
  }, [
    hyperliquidAccountInfo?.assetPositions,
    hyperliquidAccountInfo?.crossMaintenanceMarginUsed,
    hyperliquidAccountInfo?.marginSummary?.accountValue,
    hyperliquidAccountInfo?.marginSummary?.totalNtlPos,
    hyperliquidAccountInfo?.withdrawable,
  ]);

  return perpsDetails;
};
