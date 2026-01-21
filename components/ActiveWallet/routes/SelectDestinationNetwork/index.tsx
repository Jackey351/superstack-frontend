import { useAccountTokenList } from '@/components/ActiveWallet/hooks/use-account-token-list';
import EvmWalletSelector, {
  EvmWalletType,
} from '@/components/common/wallets/EvmWalletSelector';
import SolanaWalletSelector, {
  SolanaWalletType,
} from '@/components/common/wallets/SolanaWalletSelector';
import HyperliquidIcon from '@/components/HyperliquidIcon';
// import SolIcon from '@/components/SolIcon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  NetworkType,
  WalletAddressType,
  WalletType,
  useConnectedWalletAddress,
  useInputWalletAddress,
  useSelectNetworkType,
  useSelectedToken,
  useSelectedWalletType,
  useWalletAddressType,
  useWithdrawStep,
  useWithdrawToType,
} from '@/components/WithdrawToModal/store';
import IconArbitrum from '@/public/icon-arbitrum.svg';
// import IconBase from '@/public/icon-base.svg';
// import IconBSC from '@/public/icon-bsc.svg';
// import IconEthereum from '@/public/icon-ethereum.svg';
import IconBitcoin from '@/public/icon-bitcoin.svg';
import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
import { useCallback, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { getSupportedTokens } from '../Send/tokenSupport';
import { AddressInput } from './AddressInput';
import { useAtomValue } from 'jotai';
import { cryptoTokenListAtom } from '../../atoms';
import { useTranslations } from 'next-intl';

export const SelectDestinationNetwork = ({
  isExported,
}: {
  isExported?: boolean;
}) => {
  const [selectedNetworkType, setSelectNetworkType] = useSelectNetworkType();
  const [, setWalletAddressType] = useWalletAddressType();
  const [, setInputWalletAddress] = useInputWalletAddress();
  const { forward } = useWithdrawStep();
  const { publicKey } = useSolanaWallet();
  const [, setSelectedWalletType] = useSelectedWalletType();
  const [, setConnectedWalletAddress] = useConnectedWalletAddress();
  const [, setSelectedToken] = useSelectedToken();
  const { tokenList } = useAccountTokenList();
  const [withdrawToType] = useWithdrawToType();
  const t = useTranslations();

  const isEvmNetwork =
    selectedNetworkType === NetworkType.ETHEREUM ||
    selectedNetworkType === NetworkType.ARBITRUM ||
    selectedNetworkType === NetworkType.BASE ||
    selectedNetworkType === NetworkType.BSC ||
    selectedNetworkType === NetworkType.HYPEREVM;

  const cryptoTokenList = useAtomValue(cryptoTokenListAtom);
  const updateDefaultToken = useCallback(
    (network: NetworkType) => {
      const supportedTokens = getSupportedTokens(
        tokenList,
        cryptoTokenList,
        network,
        withdrawToType,
      ).filter((token) => token.available);
      if (supportedTokens.length === 0) {
        setSelectedToken(null);
      }
      setSelectedToken(supportedTokens[0]);
    },
    [cryptoTokenList, setSelectedToken, tokenList, withdrawToType],
  );

  useEffect(() => {
    if (selectedNetworkType === NetworkType.SOLANA) {
      setConnectedWalletAddress(publicKey?.toString() ?? '');
      updateDefaultToken(NetworkType.SOLANA);
      return;
    }

    if (
      selectedNetworkType === NetworkType.ETHEREUM ||
      selectedNetworkType === NetworkType.ARBITRUM ||
      selectedNetworkType === NetworkType.BASE ||
      selectedNetworkType === NetworkType.HYPERLIQUID
    ) {
      setConnectedWalletAddress('');
      updateDefaultToken(selectedNetworkType);
      return;
    }

    setConnectedWalletAddress('');
    updateDefaultToken(selectedNetworkType);
  }, [
    publicKey,
    selectedNetworkType,
    setConnectedWalletAddress,
    updateDefaultToken,
  ]);

  const Options = useMemo(() => {
    const baseOptions = [
      // {
      //   id: NetworkType.SOLANA,
      //   name: 'Solana',
      //   icon: <SolIcon className="size-4" />,
      // },
      {
        id: NetworkType.HYPERLIQUID,
        name: 'HyperCore',
        icon: <HyperliquidIcon className="size-4" />,
      },
      {
        id: NetworkType.HYPEREVM,
        name: 'HyperEVM',
        icon: <HyperliquidIcon className="size-4" />,
      },
    ];

    // if (IS_PROD_ENV) {
    //   return baseOptions;
    // }

    return [
      ...baseOptions,
      {
        id: NetworkType.BITCOIN,
        name: 'Bitcoin',
        icon: <IconBitcoin className="size-4" />,
      },
      // {
      //   id: NetworkType.ETHEREUM,
      //   name: 'Ethereum',
      //   icon: <IconEthereum className="size-4" />,
      // },
      {
        id: NetworkType.ARBITRUM,
        name: 'Arbitrum',
        icon: <IconArbitrum className="size-4" />,
      },
      // {
      //   id: NetworkType.BASE,
      //   name: 'Base',
      //   icon: <IconBase className="size-4" />,
      // },
      // {
      //   id: NetworkType.BSC,
      //   name: 'BSC',
      //   icon: <IconBSC className="size-4" />,
      // },
    ].filter((option) =>
      isExported ? option.id === NetworkType.HYPERLIQUID : true,
    );
  }, [isExported]);

  useEffect(() => {
    if (isExported) {
      setSelectNetworkType(NetworkType.HYPERLIQUID);
    } else {
      setSelectNetworkType(NetworkType.HYPERLIQUID);
      // setSelectNetworkType(NetworkType.SOLANA);
    }
  }, [isExported, setSelectNetworkType]);

  const selectedChain = Options.find(
    (option) => option.id === selectedNetworkType,
  );

  const handleSelectNetwork = (id: string) => {
    setSelectNetworkType(id as NetworkType);
    setWalletAddressType(null);
    setInputWalletAddress('');
  };

  const mapSolanaWalletType = useCallback((type: SolanaWalletType) => {
    switch (type) {
      case 'okx':
        return WalletType.OKX;
      case 'metamask':
        return WalletType.METAMASK;
      default:
        return WalletType.PHANTOM;
    }
  }, []);

  const handleSolanaSelect = useCallback(
    (type: SolanaWalletType) => {
      setSelectedWalletType(mapSolanaWalletType(type));
    },
    [mapSolanaWalletType, setSelectedWalletType],
  );

  const handleSolanaConnectSuccess = useCallback(
    ({
      walletType,
      address,
    }: {
      walletType: SolanaWalletType;
      address: string;
    }) => {
      const mapped = mapSolanaWalletType(walletType);
      setSelectedWalletType(mapped);
      setWalletAddressType(WalletAddressType.WALLET);
      setConnectedWalletAddress(address);
      forward();
    },
    [
      forward,
      mapSolanaWalletType,
      setConnectedWalletAddress,
      setSelectedWalletType,
      setWalletAddressType,
    ],
  );

  const handleSolanaConnectError = useCallback(
    ({
      walletType,
      error,
    }: {
      walletType: SolanaWalletType;
      error: unknown;
    }) => {
      console.error(`Failed to connect to ${walletType} wallet:`, error);
      toast.error('Failed to connect to wallet');
    },
    [],
  );

  const handleEvmSelect = useCallback(
    (type: EvmWalletType) => {
      switch (type) {
        case 'okx':
          setSelectedWalletType(WalletType.OKX);
          break;
        case 'rabby':
          setSelectedWalletType(WalletType.RABBY);
          break;
        case 'coinbase':
          setSelectedWalletType(WalletType.COINBASE);
          break;
        case 'metamask':
        default:
          setSelectedWalletType(WalletType.METAMASK);
      }
    },
    [setSelectedWalletType],
  );

  const handleEvmConnectSuccess = useCallback(
    ({ address }: { walletType: EvmWalletType; address: string }) => {
      setWalletAddressType(WalletAddressType.WALLET);
      setConnectedWalletAddress(address);
      forward();
    },
    [forward, setConnectedWalletAddress, setWalletAddressType],
  );

  const handleEvmConnectError = useCallback(
    ({ walletType, error }: { walletType: EvmWalletType; error: unknown }) => {
      console.error(`Failed to connect to ${walletType} wallet:`, error);
    },
    [],
  );

  return (
    <div className="flex h-full min-h-[300px] w-full flex-1 flex-col overflow-hidden">
      <div className="flex flex-col gap-2 p-4">
        <span className="text-[13px] text-slate-500">
          {t('Receiver Network:')}
        </span>
        <Select
          value={selectedNetworkType}
          onValueChange={(value) => handleSelectNetwork(value as NetworkType)}
        >
          <SelectTrigger
            className="border-white-100 bg-white-300 h-14! w-full flex-1 items-center! hover:bg-white/8"
            hideChevron={isExported}
          >
            <SelectValue>
              <div className="flex h-full items-start justify-center gap-2">
                {selectedChain && (
                  <div className="flex items-center gap-1.5 text-[15px]">
                    {selectedChain?.icon}
                    <span>{selectedChain?.name}</span>
                  </div>
                )}
              </div>
            </SelectValue>
          </SelectTrigger>
          {!isExported && (
            <SelectContent className="border-white-100 backdrop-blur-[50px]">
              {Options.map((chain) => (
                <SelectItem
                  key={chain.id}
                  value={chain.id}
                  className="flex h-10! items-center!"
                >
                  <div className="flex items-center gap-2">
                    {chain.icon}
                    <div className="flex flex-col items-start">
                      <span className="text-[15px]">{chain.name}</span>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          )}
        </Select>
      </div>
      <div className="h-px w-full bg-white/5" />

      <div className="flex flex-col gap-2 p-4">
        {selectedNetworkType === NetworkType.SOLANA && (
          <>
            <SolanaWalletSelector
              onSelect={handleSolanaSelect}
              onConnectSuccess={handleSolanaConnectSuccess}
              onConnectError={handleSolanaConnectError}
            />
            <AddressInput
              addressType={selectedNetworkType}
              onConfirm={(address) => {
                setWalletAddressType(WalletAddressType.INPUT);
                setInputWalletAddress(address);
                forward();
              }}
            />
          </>
        )}

        {isEvmNetwork && (
          <>
            <EvmWalletSelector
              onSelect={handleEvmSelect}
              onConnectSuccess={handleEvmConnectSuccess}
              onConnectError={handleEvmConnectError}
            />
            <AddressInput
              addressType={selectedNetworkType}
              onConfirm={(address) => {
                setWalletAddressType(WalletAddressType.INPUT);
                setInputWalletAddress(address);
                forward();
              }}
            />
          </>
        )}
        {!isEvmNetwork && selectedNetworkType !== NetworkType.SOLANA && (
          <AddressInput
            addressType={selectedNetworkType}
            onConfirm={(address) => {
              setWalletAddressType(WalletAddressType.INPUT);
              setInputWalletAddress(address);
              forward();
            }}
          />
        )}
      </div>
    </div>
  );
};
