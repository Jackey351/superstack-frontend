import { createPublicClient, http } from 'viem';

export const hyperevmPublicClient = createPublicClient({
  chain: {
    id: 999,
    name: 'HyperEVM',
    nativeCurrency: {
      decimals: 18,
      name: 'HYPE',
      symbol: 'HYPE',
    },
    rpcUrls: {
      default: {
        http: [process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL!],
      },
    },
  },
  transport: http(),
});
