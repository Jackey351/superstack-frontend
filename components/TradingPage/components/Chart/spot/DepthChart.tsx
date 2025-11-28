import { fetchSpotOrderbookData } from '@/api/spotDetail';
import { useQuery } from '@tanstack/react-query';
import DepthChartWithSubscribe from '../DepthChartWithSubscribe';

const SpotDepthChart = ({ universeName }: { universeName?: string }) => {
  const { data: books } = useQuery({
    queryKey: ['spot-orderbook', universeName!],
    queryFn: () => fetchSpotOrderbookData(universeName!),
    enabled: !!universeName,
    staleTime: 1000 * 60 * 5,
    refetchInterval: 1000 * 60 * 6,
    refetchOnWindowFocus: false,
  });

  return <DepthChartWithSubscribe books={books} id={universeName} />;
};

export default SpotDepthChart;
