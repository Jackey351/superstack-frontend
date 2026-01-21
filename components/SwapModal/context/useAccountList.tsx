import { useActiveWallet } from '@/context/wallet';
import { useMemo } from 'react';
import { AccountMode, Network } from 'superstack-wallet-sdk';
import SubAccountIcon from '@/public/person.svg';
import WalletAvatar from '@/components/ActiveWallet/components/WalletAvatar';
import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { TokenChain } from '@/services/OrderService/types';
import HyperliquidIcon from '@/components/HyperliquidIcon';
// import LighterIcon from '@/components/LighterIcon';

export interface TokenSource {
  name: string;
  chain: TokenChain;
  avatar: React.ReactNode;
}
export interface AccountInfo {
  address: string;
  parentAddress?: string;
  name: string;
  isUnifiedMode: boolean;
  isParentUnifiedMode: boolean;
  isSuperstackRootAccount: boolean;
  isSuperstackSubAccount: boolean;
  isHyperliquidSubAccount: boolean;
  avatar: React.ReactNode;
  supportedTokenSource: Array<TokenSource>;
  hyperliquidSubAccounts?: AccountInfo[];
}

const HyperliquidPerpsTokenSource: TokenSource = {
  name: 'HyperCore Perps',
  chain: TokenChain.HyperPerps,
  avatar: <HyperliquidIcon />,
};

const HyperliquidSpotTokenSource: TokenSource = {
  name: 'HyperCore Spot',
  chain: TokenChain.HyperCore,
  avatar: <HyperliquidIcon />,
};

// const LighterPerpsTokenSource: TokenSource = {
//   name: 'Lighter Perps',
//   chain: TokenChain.LighterPerps,
//   avatar: <LighterIcon />,
// };

export function useAccountList({
  selectedSuperstackEthereumAddress,
}: {
  selectedSuperstackEthereumAddress: string | undefined;
}) {
  const { walletInfo } = useActiveWallet();

  const superstackEthereumAccountList = useMemo<AccountInfo[]>(() => {
    const rootAccount = walletInfo?.wallets.find(
      (wallet) =>
        wallet.network === Network.Ethereum && wallet.wallet_set === 'Main',
    );
    const subAccounts = walletInfo?.wallets.filter(
      (wallet) =>
        wallet.network === Network.Ethereum &&
        wallet.wallet_set.startsWith('Secondary-'),
    );
    return [
      {
        address: rootAccount?.address ?? '',
        name: walletInfo?.account_info.name ?? 'Main',
        isUnifiedMode:
          walletInfo?.account_info.credit_account?.account_mode ===
          AccountMode.Unified,
        isParentUnifiedMode:
          walletInfo?.account_info.credit_account?.account_mode ===
          AccountMode.Unified,
        isSuperstackRootAccount: true,
        isSuperstackSubAccount: false,
        isHyperliquidSubAccount: false,
        avatar: (
          <WalletAvatar
            className="size-4 shrink-0 grow-0 basis-4"
            address={rootAccount?.address}
          />
        ),
        supportedTokenSource: [
          HyperliquidPerpsTokenSource,
          HyperliquidSpotTokenSource,
          // LighterPerpsTokenSource,
        ],
        hyperliquidSubAccounts: [],
      },
      ...(subAccounts ?? [])
        .filter((subAccount) => {
          const subAccountInfo = walletInfo?.account_info.sub_accounts.find(
            (w) => w.account_index === subAccount.account_index,
          );
          return subAccountInfo?.is_enabled ?? false;
        })
        .map((subAccount) => ({
          address: subAccount.address,
          name:
            walletInfo?.account_info.sub_accounts.find(
              (w) => w.account_index === subAccount.account_index,
            )?.name ?? '',
          isUnifiedMode:
            walletInfo?.account_info.sub_accounts.find(
              (w) => w.account_index === subAccount.account_index,
            )?.credit_account?.account_mode === AccountMode.Unified,
          isParentUnifiedMode:
            walletInfo?.account_info.sub_accounts.find(
              (w) => w.account_index === subAccount.account_index,
            )?.credit_account?.account_mode === AccountMode.Unified,
          isSuperstackRootAccount: false,
          isSuperstackSubAccount: true,
          isHyperliquidSubAccount: false,
          avatar: (
            <WalletAvatar
              className="size-4 shrink-0 grow-0 basis-4"
              address={subAccount.address}
            />
          ),
          supportedTokenSource: [
            HyperliquidPerpsTokenSource,
            HyperliquidSpotTokenSource,
            // LighterPerpsTokenSource,
          ],
          hyperliquidSubAccounts: [],
        })),
    ];
  }, [
    walletInfo?.account_info.name,
    walletInfo?.account_info.sub_accounts,
    walletInfo?.wallets,
    walletInfo?.account_info.credit_account?.account_mode,
  ]);

  const { data: hyperliquidSubAccounts } = useQuery({
    queryKey: [
      'sub-accounts-list',
      { user: (selectedSuperstackEthereumAddress ?? '') as `0x${string}` },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.subAccounts(params),
    enabled:
      !!selectedSuperstackEthereumAddress &&
      superstackEthereumAccountList.some(
        (account) => account.address === selectedSuperstackEthereumAddress,
      ),
  });

  const accountList = useMemo<AccountInfo[]>(() => {
    return superstackEthereumAccountList.map((account) => {
      return {
        ...account,
        hyperliquidSubAccounts: (hyperliquidSubAccounts ?? [])
          .filter((subAccount) => subAccount.master === account.address)
          .map((subAccount) => ({
            address: subAccount.subAccountUser,
            parentAddress: account.address,
            name: subAccount.name,
            isUnifiedMode: false,
            isParentUnifiedMode: account.isUnifiedMode,
            isHyperliquidSubAccount: true,
            isSuperstackRootAccount: false,
            isSuperstackSubAccount: false,
            supportedTokenSource: [
              HyperliquidPerpsTokenSource,
              HyperliquidSpotTokenSource,
            ],
            avatar: (
              <div className="flex size-4 shrink-0 grow-0 basis-4 items-center justify-center rounded-full bg-white/10">
                <SubAccountIcon className="size-2 shrink-0 grow-0 basis-2" />
              </div>
            ),
          })),
      };
    });
  }, [superstackEthereumAccountList, hyperliquidSubAccounts]);

  return accountList;
}
