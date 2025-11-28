import Container from '../Container';
import LiquidationChart from './LiquidationChart';
import DepthChart from './DepthChart';
import PerpsTVChart from '@/components/TradingView/PerpsTVChart';
import LiquidationHeatMap from './LiquidationHeatMap';

const PerpsChart = () => {
  return (
    <Container
      priceChart={<PerpsTVChart />}
      liquidationChart={<LiquidationChart />}
      depthChart={<DepthChart />}
      liquidationHeatMap={<LiquidationHeatMap />}
    />
  );
};

export default PerpsChart;
