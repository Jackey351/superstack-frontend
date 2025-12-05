import {
  fetchLighterProtocolVault,
  fetchLighterUserVault,
} from '@/api/lighter';
import { useQuery } from '@tanstack/react-query';

export const useLighterVault = () => {
  const { data: protocol, isLoading: isLoadingProtocol } = useQuery({
    queryKey: ['lighter-protocol', { accountIndex: 0 }],
    queryFn: () => fetchLighterProtocolVault({ accountIndex: 0 }),
  });

  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ['lighter-user-vaults', { accountIndex: 616562 }],
    queryFn: () => fetchLighterUserVault({ accountIndex: 616562 }),
  });

  return {
    lighterProtocol: {
      isLoading: isLoadingProtocol,
      data: protocol ?? [],
    },
    lighterUser: {
      isLoading: isLoadingUser,
      data: user ?? [],
    },
  };
};
