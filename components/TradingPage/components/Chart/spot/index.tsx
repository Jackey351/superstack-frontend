import HyperCoreTVChart from '@/components/TradingView/HyperCoreTVChart';
import SpotTVChart from '@/components/TradingView/SpotTVChart';
import Container from '../Container';
import DepthChart from './DepthChart';

const SpotChart = ({
  universeName,
  isHyperCore,
  szDecimals,
}: {
  universeName?: string;
  isHyperCore?: boolean;
  szDecimals?: number;
}) => {
  return (
    <Container
      priceChart={
        isHyperCore ? (
          <HyperCoreTVChart
            universeName={universeName}
            szDecimals={szDecimals}
          />
        ) : (
          <SpotTVChart />
        )
      }
      depthChart={<DepthChart universeName={universeName} />}
      showHeader={isHyperCore}
    />
  );
};

export default SpotChart;
