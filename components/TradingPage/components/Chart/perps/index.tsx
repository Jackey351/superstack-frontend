import Container from '../Container';
import LiquidationChart from './LiquidationChart';
import DepthChart from './DepthChart';
import PerpsTVChart from '@/components/TradingView/PerpsTVChart';
import LiquidationHeatMap from './LiquidationHeatMap';
import { IS_SIT_ENV } from '@/constants';

const PerpsChart = () => {
  return (
    <Container
      priceChart={<PerpsTVChart />}
      liquidationChart={<LiquidationChart />}
      depthChart={<DepthChart />}
      {...(IS_SIT_ENV && { liquidationHeatMap: <LiquidationHeatMap /> })}
    />
  );
};

export default PerpsChart;
