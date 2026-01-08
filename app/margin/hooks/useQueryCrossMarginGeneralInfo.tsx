import { useQuery } from '@tanstack/react-query';
import { getGeneralInfo } from '@/api/crossMargin';

export const useQueryCrossMarginGeneralInfo = ({
  enabled = true,
  refetchInterval,
}: {
  enabled?: boolean;
  refetchInterval?: number;
} = {}) => {
  return useQuery({
    queryKey: ['cross-margin-general-info', undefined],
    queryFn: () => getGeneralInfo(),
    enabled,

    refetchInterval,
  });
};
