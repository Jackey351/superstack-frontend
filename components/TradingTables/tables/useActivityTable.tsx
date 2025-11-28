import { ActivityItem, fetchActivity } from '@/api/activity';
import {
  activityTypeMap,
  categoryMap,
} from '@/components/ActiveWallet/routes/Activity/ActivityDetails';
import AddressDropDownMenu from '@/components/AddressDropDownMenu';
import { formatNumber } from '@/components/DisplayNumber';
import { useIsWalletReady } from '@/context/misc/useIsWalletReady';
import { useSubscribeUserData } from '@/hooks/use-subscribe-user-data';
import { isValidEvmTxHash, isValidSolanaTxSig } from '@/lib/utils';
// import HyperliquidIcon from '@/public/hyperliquid.webp';
// import SolIcon from '@/public/sol_black_bg.webp';
// import ETH from '@/public/eth.svg';
import { isAddress as isSolanaAddress } from '@solana/kit';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { isEqual } from 'lodash-es';
import { useTranslations } from 'next-intl';
import numeral from 'numeral';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { BasicTextCell, BasicTextHeader } from '../cells/BasicText';
import { DateTimeCell, DateTimeHeader } from '../cells/DateTime';
import { TransactionHashCell } from '../cells/TransactionHash';
import { useVault } from '@/hooks/use-vault';
import SolIcon from '@/components/SolIcon';
import IconArbitrum from '@/public/icon-arbitrum.svg';
import IconBase from '@/public/icon-base.svg';
// import IconBitcoin from '@/public/icon-bitcoin.svg';
import IconEthereum from '@/public/icon-ethereum.svg';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import { isAddress as isEVMAddress } from 'viem';
import { useMisc } from '@/hooks/use-misc';

export function useActivityTable({
  enabled = true,
}: { enabled?: boolean } = {}) {
  const queryClient = useQueryClient();
  const t = useTranslations();
  const { accountName } = useMisc();
  const { wallet } = useActiveWallet();
  const isWalletReady = useIsWalletReady();
  const solanaAddress = wallet?.solanaAddress ?? '';
  const evmAddress = wallet?.ethereumAddress ?? '';
  const address =
    // '0x6fdad3b04042d3ff8a60ed41596cd5d546b490f1,BjAc1zj6f8yQjtCEnyoq3RRAuAj61bRmCGH1QTf2H6Kb' ??
    // '6qrp8Pv3YM9uuP4Bi17rjEsS9E8crLpfMwVLGvNRQPPr,0x803c795764e4108db14184f11bba2ea49e9edfce' ??
    `${solanaAddress},${evmAddress}`;
  const [activityData, setActivityData] = useState<ActivityItem[]>([]);

  const {
    vault: { vaultList },
  } = useVault();

  const accountType = useMemo(() => {
    if (wallet?.isHyperliquidMainEthereumAddress) {
      return 'main';
    } else if (wallet?.isHyperliquidSubAccountEthereumAddress) {
      return 'sub_account';
    } else if (wallet?.isHyperliquidVaultEthereumAddress) {
      return 'vault';
    }
  }, [
    wallet?.isHyperliquidMainEthereumAddress,
    wallet?.isHyperliquidSubAccountEthereumAddress,
    wallet?.isHyperliquidVaultEthereumAddress,
  ]);

  const queryKey = useMemo(
    () =>
      [
        'activity-deposit-withdraw',
        { wallet_address: address, accountType: accountType, limit: 500 },
      ] as [
        'activity-deposit-withdraw',
        {
          wallet_address: string;
          limit?: number;
          accountType?: 'main' | 'sub_account' | 'vault';
        },
      ],
    [address, accountType],
  );

  const {
    data: activityDataRes,
    isLoading: activityLoading,
    isEnabled: isActivityEnabled,
    error: activityError,
  } = useQuery({
    queryKey: queryKey,
    queryFn: (ctx) => {
      return fetchActivity({
        isDepositWithdraw: true,
        wallet_address: ctx.queryKey[1]?.wallet_address ?? '',
        accountType: ctx.queryKey[1]?.accountType ?? 'main',
        limit: ctx.queryKey[1]?.limit ?? 500,
      });
    },
    refetchInterval: 1000 * 20,
    enabled: !!(
      wallet?.solanaAddress &&
      wallet?.ethereumAddress &&
      isWalletReady &&
      enabled
    ),
  });

  useSubscribeUserData(() => {
    if (isActivityEnabled && !activityLoading) {
      const state = queryClient.getQueryState(queryKey);
      const lastFetch = state?.dataUpdatedAt ?? 0;
      const now = Date.now();
      // if the last fetch is less than 3 seconds, skip the refetch
      if (now - lastFetch >= 1000 * 2) {
        setTimeout(() => {
          queryClient.refetchQueries({ queryKey });
        }, 2000);
      }
    }
  }, [queryClient, isActivityEnabled, activityLoading]);

  const activityColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (activity: ActivityItem) => {
          return <DateTimeCell unixTimestamp={activity.timestamp} />;
        },
        getRawHeader: () => t('Date'),
        getRawData: (activity: ActivityItem) => {
          return new Date(activity.timestamp).toISOString();
        },
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (activity: ActivityItem) => {
          return (
            <BasicTextCell
              text={
                activity.category === 'transfer'
                  ? activityTypeMap[activity.activity_type]
                  : categoryMap[activity.category]
              }
              align="left"
              className="font-sans text-sm!"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('From')} align="left" />,
        cell: (activity: ActivityItem) => {
          let content: ReactNode = '-';
          if (activity.from_address) {
            content = (
              <>
                {/* <Image
                  src={
                    isSolanaAddress(activity.from_address) ||
                    activity.chain === 0
                      ? SolIcon
                      : HyperliquidIcon
                  }
                  alt={activity.chain === 0 ? 'sol' : 'hype'}
                  className="size-[14px]"
                />{' '} */}
                {activity.category === 'deposit' ? (
                  activity.metadata?.bridge_user_network?.startsWith('Eth') ? (
                    <IconEthereum className="size-[14px]" />
                  ) : activity.metadata?.bridge_user_network?.startsWith(
                      'Base',
                    ) ? (
                    <IconBase className="size-[14px]" />
                  ) : activity.metadata?.bridge_user_network?.startsWith(
                      'Arb',
                    ) ? (
                    <IconArbitrum className="size-[14px]" />
                  ) : activity.metadata?.bridge_user_network?.startsWith(
                      'Solana',
                    ) || isSolanaAddress(activity.from_address) ? (
                    <SolIcon className="size-[14px]" />
                  ) : activity.metadata?.bridge_user_network?.startsWith(
                      'Hyper',
                    ) || isEVMAddress(activity.from_address) ? (
                    <HyperliquidIcon className="size-[14px]" />
                  ) : null
                ) : isSolanaAddress(activity.from_address) ||
                  activity.chain === 0 ? (
                  <SolIcon className="size-[14px]" />
                ) : (
                  <HyperliquidIcon className="size-[14px]" />
                )}
                <AddressDropDownMenu
                  address={activity.from_address ?? ''}
                  formatParams={[4, 4, false]}
                  dropdownMenuContentClassName="pl-4"
                />
              </>
            );
          } else if (activity.activity_type === 'vault_withdraw') {
            content =
              vaultList.data.find(
                (vault) =>
                  vault.summary.vaultAddress === activity.metadata?.vault,
              )?.summary.name ?? '-';
          } else if (activity.activity_type === 'vault_deposit') {
            content = `${accountName} (${t('Master')})`;
          }

          return (
            <BasicTextCell
              align="left"
              text={<div className="flex gap-1">{content}</div>}
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('To')} align="left" />,
        cell: (activity: ActivityItem) => {
          let content: ReactNode = '-';
          if (activity.to_address) {
            content = (
              <>
                {/* <Image
                  src={
                    isSolanaAddress(activity.to_address) || activity.chain === 0
                      ? SolIcon
                      : HyperliquidIcon
                  }
                  alt={activity.chain === 0 ? 'sol' : 'hype'}
                  className="size-[14px]"
                /> */}
                {activity.category === 'withdraw' ? (
                  activity.metadata?.bridge_target_network?.startsWith(
                    'Eth',
                  ) ? (
                    <IconEthereum className="size-[14px]" />
                  ) : activity.metadata?.bridge_target_network?.startsWith(
                      'Base',
                    ) ? (
                    <IconBase className="size-[14px]" />
                  ) : activity.metadata?.bridge_target_network?.startsWith(
                      'Arb',
                    ) ? (
                    <IconArbitrum className="size-[14px]" />
                  ) : activity.metadata?.bridge_target_network?.startsWith(
                      'Solana',
                    ) || isSolanaAddress(activity.to_address) ? (
                    <SolIcon className="size-[14px]" />
                  ) : activity.metadata?.bridge_target_network?.startsWith(
                      'Hyper',
                    ) || isEVMAddress(activity.to_address) ? (
                    <HyperliquidIcon className="size-[14px]" />
                  ) : null
                ) : isSolanaAddress(activity.to_address) ||
                  activity.chain === 0 ? (
                  <SolIcon className="size-[14px]" />
                ) : (
                  <HyperliquidIcon className="size-[14px]" />
                )}
                <AddressDropDownMenu
                  address={activity.to_address ?? ''}
                  formatParams={[4, 4, false]}
                  dropdownMenuContentClassName="pl-4"
                />
              </>
            );
          } else if (activity.activity_type === 'vault_deposit') {
            content =
              vaultList.data.find(
                (vault) =>
                  vault.summary.vaultAddress === activity.metadata?.vault,
              )?.summary.name ?? '-';
          } else if (activity.activity_type === 'vault_withdraw') {
            content = `${accountName} (${t('Master')})`;
          }
          return (
            <BasicTextCell
              align="left"
              text={<div className="flex gap-1">{content}</div>}
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Amount')} align="left" />,
        cell: (activity: ActivityItem) => (
          <BasicTextCell
            align="left"
            text={
              <div className="flex flex-col">
                {activity.token_ui_amount ? (
                  <div
                    className={`flex ${activity.category === 'withdraw' ? 'text-red-100' : 'text-green-100'}`}
                  >
                    {[
                      'sub_account_transfer',
                      'vault_withdraw',
                      'vault_deposit',
                    ].includes(activity.activity_type)
                      ? ''
                      : activity.category === 'withdraw'
                        ? '-'
                        : '+'}
                    {formatNumber({
                      amount:
                        activity.category === 'withdraw'
                          ? (numeral(activity.token_ui_amount ?? 0)
                              .add(activity.fee ?? 0)
                              .value() ?? 0)
                          : activity.category === 'vault_create'
                            ? // vault create doesn't subtract fee
                              (numeral(activity.token_ui_amount ?? 0).value() ??
                              0)
                            : (numeral(activity.token_ui_amount ?? 0)
                                .subtract(activity.fee ?? 0)
                                .value() ?? 0),
                      optionalMantissa: true,
                      decimalsCount: activity.token_decimals ?? 6,
                    })}{' '}
                    {activity.token_symbol ??
                      activity.token ??
                      activity.token_mint}
                  </div>
                ) : (
                  '-'
                )}
              </div>
            }
          />
        ),
      },
      {
        header: <BasicTextHeader title={t('Transaction')} align="left" />,
        cell: (activity: ActivityItem) => {
          return (
            <TransactionHashCell
              align="left"
              hash={activity.tx_signature}
              href={
                // !(
                //   activity.chain === 2 &&
                //   (activity.category === 'withdraw' ||
                //     activity.category === 'deposit')
                // )
                //   ?
                `${activity.chain === 0 ? 'https://solscan.io/tx/' : 'https://app.hyperliquid.xyz/explorer/tx/'}${activity.tx_signature}`
                // : undefined
              }
            />
          );
        },
      },
    ];
  }, [accountName, t, vaultList.data]);

  useEffect(() => {
    const formattedData = activityDataRes
      ? activityDataRes.data
          .filter((item) => {
            if (
              (item.category === 'deposit' || item.category === 'withdraw') &&
              !!wallet?.isHyperliquidMainEthereumAddress
            ) {
              return (
                isValidEvmTxHash(item.tx_signature) ||
                isValidSolanaTxSig(item.tx_signature)
              );
            }
            if (
              item.category === 'sub_account_transfer' &&
              (!!wallet?.isHyperliquidSubAccountEthereumAddress ||
                !!wallet?.isHyperliquidMainEthereumAddress)
            ) {
              return true;
            }
            if (
              item.category === 'vault_create' &&
              !!wallet?.isHyperliquidVaultEthereumAddress
            ) {
              return true;
            }
            return false;
          })
          .sort((a, b) => b.timestamp - a.timestamp)
          .map((item) => ({
            ...item,
            activity_type:
              item.activity_type === 'transfer' && item.from_address === address
                ? 'send'
                : item.activity_type === 'transfer' &&
                    item.to_address === address
                  ? 'receive'
                  : item.activity_type,
          }))
      : [];
    setActivityData((prev) => {
      if (isEqual(prev, formattedData)) {
        return prev;
      }
      return formattedData ?? [];
    });
  }, [
    activityDataRes,
    address,
    wallet?.ethereumAddress,
    wallet?.isHyperliquidMainEthereumAddress,
    wallet?.isHyperliquidSubAccountEthereumAddress,
    wallet?.isHyperliquidVaultEthereumAddress,
  ]);

  return {
    activityColumns,
    activityData,
    activityLoading,
    activityError,
  };
}
