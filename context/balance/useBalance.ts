import { useActiveWallet } from '@/context/wallet';
import {
  useEffect,
  useMemo,
  // useRef,
  useState,
} from 'react';
import BigNumber from 'bignumber.js';
import { useQuery } from '@tanstack/react-query';
import {
  SOL_DECIMALS,
  // SOL_DECIMALS,
  SOLANA_USDC_MINT,
} from '@/constants';
// import { createSolanaRpcSubscriptions, address } from '@solana/kit';
import { createPublicClient, formatEther, http } from 'viem';
import {
  AccountInfo,
  Connection,
  ParsedAccountData,
  PublicKey,
  LAMPORTS_PER_SOL,
} from '@solana/web3.js';
import { HyperliquidSpotBalance } from '@/services/hyperliquid';
import { HyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';

const client = createPublicClient({
  chain: {
    id: 999,
    name: 'HyperEVM',
    network: 'hyperevm',
    nativeCurrency: {
      decimals: 18,
      name: 'HYPE',
      symbol: 'HYPE',
    },
    rpcUrls: {
      default: { http: ['https://rpc.hyperliquid.xyz/evm'] },
      public: { http: ['https://rpc.hyperliquid.xyz/evm'] },
    },
  },
  transport: http(process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL!),
});

export function useBalance({
  clearinghouseState,
  hyperliquidSpotBalance,
  solToUsdc,
  solanaTokenAccounts,
}: {
  clearinghouseState: HyperliquidUserData['clearinghouseState'] | null;
  hyperliquidSpotBalance: HyperliquidSpotBalance[];
  solToUsdc: string;
  solanaTokenAccounts: Array<{
    pubkey: PublicKey;
    account: AccountInfo<ParsedAccountData>;
  }>;
}) {
  // const [
  //   solBalanceRefetchInterval,
  //   //  setSolBalanceRefetchInterval
  // ] = useState(20000);
  const { wallet } = useActiveWallet();
  const { data: solBalanceRes = '0', refetch: refetchSolBalance } = useQuery({
    queryKey: ['solana-balance', wallet?.solanaAddress ?? ''],
    queryFn: async ({ queryKey: [, address] }) => {
      if (!address) return '0';
      const connection = new Connection(
        process.env.NEXT_PUBLIC_SOLANA_RPC_URL!,
        'confirmed',
      );
      const balance = await connection.getBalance(new PublicKey(address));
      return BigNumber(balance)
        .div(LAMPORTS_PER_SOL)
        .decimalPlaces(SOL_DECIMALS)
        .toString();
    },
    enabled: !!wallet?.solanaAddress && false,
    // refetchInterval: solBalanceRefetchInterval,
  });
  const { data: hypeBalance = '0' } = useQuery({
    queryKey: ['hype-balance', wallet?.ethereumAddress ?? ''],
    queryFn: ({ queryKey: [, ethereumAddress] }) =>
      client
        .getBalance({
          address: ethereumAddress as `0x${string}`,
        })
        .then((res) => formatEther(BigInt(res))),
    enabled: !!wallet?.ethereumAddress,
    // refetchInterval: 5000,
  });
  const [solBalance, setSolBalance] = useState(solBalanceRes);
  const [solanaUsdcBalance, setSolanaUsdcBalance] = useState('0');
  const [hyperUsdcBalance, setHyperUsdcBalance] = useState('0');
  const [hyperSpotBalance, setHyperSpotBalance] = useState('0');
  // const maxReconnectAttempts = 5;
  // const reconnectDelay = 3000;
  const solBalanceInUsdc = useMemo(() => {
    const balance = BigNumber(solToUsdc).times(BigNumber(solBalance));
    if (balance.isNegative() || balance.isNaN()) {
      return new BigNumber(0);
    }
    return balance;
  }, [solBalance, solToUsdc]);
  // const abortController = useRef(new AbortController());

  useEffect(() => {
    setSolBalance(solBalanceRes);
  }, [solBalanceRes]);
  useEffect(() => {
    const solUsdcToken = solanaTokenAccounts.find(
      (tokenAccount) =>
        tokenAccount.account.data.parsed.info.mint === SOLANA_USDC_MINT,
    );
    if (solUsdcToken) {
      setSolanaUsdcBalance(
        solUsdcToken.account.data.parsed.info.tokenAmount.uiAmountString,
      );
    }
  }, [solanaTokenAccounts]);
  useEffect(() => {
    if (clearinghouseState) {
      let balance = BigNumber(
        clearinghouseState?.marginSummary?.accountValue ?? 0,
      ).minus(clearinghouseState?.marginSummary?.totalMarginUsed ?? 0);
      if (balance.isNegative()) {
        balance = new BigNumber(0);
      }
      setHyperUsdcBalance(balance.toString());
    }
  }, [clearinghouseState, setHyperUsdcBalance]);
  useEffect(() => {
    const usdc = hyperliquidSpotBalance.find((token) => token.coin === 'USDC');
    if (usdc) {
      setHyperSpotBalance(BigNumber(usdc.total).minus(usdc.hold).toString());
    }
  }, [hyperliquidSpotBalance]);

  // not support solana token for now
  // useEffect(() => {
  //   const accountTracker = async () => {
  //     const connect = async (attempt: number = 0) => {
  //       try {
  //         if (!wallet?.solanaAddress) {
  //           return;
  //         }
  //         const accountNotifications = await createSolanaRpcSubscriptions(
  //           process.env.NEXT_PUBLIC_SOLANA_WS_RPC_URL!,
  //         )
  //           .accountNotifications(address(wallet.solanaAddress), {
  //             commitment: 'confirmed',
  //           })
  //           .subscribe({ abortSignal: abortController.current.signal });

  //         console.log('createSolanaRpcSubscriptions connected');

  //         // Connection successful

  //         for await (const notification of accountNotifications) {
  //           const currentLamports = Number(notification.value.lamports);
  //           setSolBalance(
  //             BigNumber(currentLamports)
  //               .div(10 ** SOL_DECIMALS)
  //               .toString(),
  //           );
  //         }
  //       } catch (error) {
  //         console.error('createSolanaRpcSubscriptions error: ', error);
  //         refetchSolBalance();

  //         if (
  //           attempt < maxReconnectAttempts &&
  //           wallet?.solanaAddress &&
  //           !abortController.current.signal.aborted
  //         ) {
  //           // Exponential backoff reconnection
  //           const delay = reconnectDelay * Math.pow(2, attempt);
  //           setTimeout(() => {
  //             if (
  //               wallet?.solanaAddress &&
  //               !abortController.current.signal.aborted
  //             ) {
  //               connect(attempt + 1);
  //             }
  //           }, delay);
  //         } else {
  //           setSolBalanceRefetchInterval(2000);
  //         }
  //       }
  //     };

  //     connect();
  //   };
  //   accountTracker();
  // }, [
  //   abortController,
  //   refetchSolBalance,
  //   wallet?.solanaAddress,
  //   maxReconnectAttempts,
  //   reconnectDelay,
  // ]);

  return {
    solBalance,
    solBalanceInUsdc,
    hyperUsdcBalance,
    hypeBalance,
    solanaUsdcBalance,
    hyperSpotBalance,
    refetchSolBalance,
  };
}
