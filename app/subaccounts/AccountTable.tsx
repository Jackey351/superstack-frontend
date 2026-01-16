import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { BasicTextHeader } from '@/components/TradingTables/cells/BasicText';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { BasicNumberCell } from '@/components/TradingTables/cells/BasicNumber';
import { useActiveWallet } from '@/context/wallet';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { useMisc } from '@/hooks/use-misc';
import EditIcon from '@/public/edit.svg';
import SubAccountIcon from '@/public/person.svg';
import { WalletAddressCell } from '@/components/TradingTables/cells/WalletAddress';
import WalletAvatar from '@/components/ActiveWallet/components/WalletAvatar';
import { Button } from '@/components/ui/button';
import { TradingTableInner } from '@/components/TradingTables/components/TradingTableInner';
import { toast } from 'sonner';
import CreateOrEditSubAccountModal from './CreateOrEditSubAccountModal';
import UpdateNameModal from '@/components/ActiveWallet/routes/Settings/UpdateNameModal';
import SubAccountTransferModal from './SubAccountTransferModal';
import { SubAccountTransferType } from './SubAccountTransferModal/context/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import BigNumber from 'bignumber.js';
import {
  getAccountList,
  getMainAccountInfo,
  setAccountIndex,
} from '@/services/lighter';
import { retry } from '@/lib/retry';

interface AccountTableData {
  isMaster: boolean;
  name: string;
  address: string;
  perpsAccountEquity: string | number;
  spotAccountEquity: string | number;
  accountIndex?: number;
}

const AccountTable: FC<{
  className?: string;
}> = ({ className }) => {
  const t = useTranslations();
  const [data, setData] = useState<AccountTableData[]>([]);
  const { hyperliquidSubAccounts, wallet, setWallet } = useActiveWallet();
  const { hyperliquidUserData } = useHyperliquidUserData(
    wallet?.ethereumMainAddress,
  );
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { accountName } = useMisc();
  const lighterAccountList = getAccountList();
  const lighterMainAccountInfo = getMainAccountInfo();

  const handleSetAccount = useCallback(
    (row: AccountTableData) => async () => {
      if (row.address) {
        setWallet({
          ethereumAddress: row.address,
        });
      }
      if (row.accountIndex) {
        setAccountIndex(row.accountIndex);
        try {
          await retry(() =>
            wallet?.walletAPI?.lighterChangeKey({
              lighter_account_index: row.accountIndex!,
              wallet_address: row.address,
            }),
          );
          localStorage.removeItem('retry_request_change_key');
        } catch (_error) {
          localStorage.setItem(
            'retry_request_change_key',
            JSON.stringify(true),
          );
        }
      }
      toast.success(
        t('switch_to_account', {
          accountName: row.isMaster ? `${row.name} (${t('Master')})` : row.name,
        }),
      );
    },
    [setWallet, wallet?.walletAPI, t],
  );
  const columns = useMemo(() => {
    return [
      {
        header: <BasicTextHeader title={t('Name')} align="left" />,
        cell: (row: AccountTableData) => {
          return (
            <div className="flex items-center gap-2 font-sans text-sm">
              {row.isMaster ? (
                <WalletAvatar
                  className="size-4 shrink-0"
                  address={row.address}
                />
              ) : (
                <div className="flex size-4 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <SubAccountIcon className="size-2 text-slate-200" />
                </div>
              )}
              <span>{row.name}</span>
              {row.isMaster && (
                <span className="text-slate-500">({t('Master')})</span>
              )}
              {row.isMaster ? (
                <UpdateNameModal
                  trigger={
                    <EditIcon className="size-3.5 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
                  }
                />
              ) : (
                <CreateOrEditSubAccountModal
                  initialName={row.name}
                  subAccountAddress={row.address}
                  trigger={
                    <EditIcon className="size-3.5 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
                  }
                />
              )}
            </div>
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Address')} align="left" />,
        cell: (row: AccountTableData) => {
          return (
            <WalletAddressCell
              address={row.address}
              filterKey={undefined}
              align="left"
              className="text-xs"
              copyable
            />
          );
        },
      },
      {
        header: (
          <BasicTextHeader title={t('Perps Account Equity')} align="left" />
        ),
        cell: (row: AccountTableData) => {
          return (
            <BasicNumberCell
              amount={row.perpsAccountEquity}
              prefix="$"
              align="left"
              className="text-xs"
              decimalsCount={4}
              trimMantissa
            />
          );
        },
      },
      {
        header: (
          <BasicTextHeader title={t('Spot Account Equity')} align="left" />
        ),
        cell: (row: AccountTableData) => {
          return (
            <BasicNumberCell
              amount={row.spotAccountEquity}
              prefix="$"
              align="left"
              className="text-xs"
              decimalsCount={4}
              trimMantissa
            />
          );
        },
      },
      {
        header: <BasicTextHeader title="" align="left" />,
        cell: (row: AccountTableData) => {
          return (
            <div className="flex gap-3 text-left">
              <Button
                variant="blue"
                size="sm"
                className="h-7 px-2.5 font-sans text-xs"
                onClick={handleSetAccount(row)}
              >
                {t('Trade')}
              </Button>
              {!row.isMaster && (
                <SubAccountTransferModal
                  trigger={
                    <Button
                      variant="blue"
                      size="sm"
                      className="h-7 px-2.5 font-sans text-xs"
                    >
                      {t('Deposit')}
                    </Button>
                  }
                  type={SubAccountTransferType.Deposit}
                  initialAccountAddress={row.address}
                  initialAccountIndex={row.accountIndex}
                />
              )}
              {!row.isMaster && (
                <SubAccountTransferModal
                  trigger={
                    <Button
                      variant="blue"
                      size="sm"
                      className="h-7 px-2.5 font-sans text-xs"
                    >
                      {t('Withdraw')}
                    </Button>
                  }
                  type={SubAccountTransferType.Withdraw}
                  initialAccountAddress={row.address}
                  initialAccountIndex={row.accountIndex}
                />
              )}
            </div>
          );
        },
      },
    ];
  }, [handleSetAccount, t]);

  useEffect(() => {
    const data: AccountTableData[] = [];
    let spotAccountEquity = 0;
    for (const balance of hyperliquidUserData?.spotState?.balances ?? []) {
      if (balance.coin === 'USDC') {
        spotAccountEquity += BigNumber(balance.total)
          .minus(balance.hold)
          .times(1)
          .toNumber();
      } else {
        const universe = hyperCoreMarketData.universe.find(
          (u) => u.tokens[0] === balance.token,
        );
        const token = getHyperliquidCoinInfo({
          universeName: universe?.name ?? '',
          chain: TokenChain.HyperCore,
          hyperCoreMarketData,
          spotBalances: hyperliquidUserData?.spotBalances,
        });
        if (token) {
          spotAccountEquity += BigNumber(balance.total)
            .minus(balance.hold)
            .times(token.currentPriceInUSD)
            .toNumber();
        }
      }
    }

    data.push({
      isMaster: true,
      name: accountName,
      address: wallet?.ethereumMainAddress ?? '',
      perpsAccountEquity:
        Number(
          hyperliquidUserData?.clearinghouseState?.marginSummary
            ?.accountValue ?? 0,
        ) + Number(lighterMainAccountInfo?.available_balance ?? 0),
      spotAccountEquity,
      accountIndex: lighterMainAccountInfo?.account_index,
    });
    for (const subAccount of hyperliquidSubAccounts) {
      let spotAccountEquity = 0;
      for (const balance of subAccount.spotState?.balances ?? []) {
        if (balance.coin === 'USDC') {
          spotAccountEquity += BigNumber(balance.total)
            .minus(balance.hold)
            .toNumber();
        } else {
          const universe = hyperCoreMarketData.universe.find(
            (u) => u.tokens[0] === balance.token,
          );
          const token = getHyperliquidCoinInfo({
            universeName: universe?.name ?? '',
            chain: TokenChain.HyperCore,
            hyperCoreMarketData,
            spotBalances: subAccount?.spotState?.balances ?? [],
          });
          if (token) {
            spotAccountEquity += BigNumber(balance.total)
              .minus(balance.hold)
              .times(token.currentPriceInUSD)
              .toNumber();
          }
        }
      }
      const lighterAccount = lighterAccountList.find(
        (account) => account.description === subAccount.subAccountUser,
      );
      data.push({
        isMaster: false,
        name: subAccount.name,
        address: subAccount.subAccountUser ?? '',
        perpsAccountEquity:
          Number(
            subAccount.clearinghouseState?.marginSummary?.accountValue ?? 0,
          ) + Number(lighterAccount?.available_balance ?? 0),
        spotAccountEquity,
        accountIndex: lighterAccount?.account_index,
      });
    }
    setData(data);
  }, [
    accountName,
    hyperCoreMarketData,
    hyperliquidSubAccounts,
    hyperliquidUserData,
    hyperliquidUserData?.clearinghouseState?.marginSummary?.accountValue,
    hyperliquidUserData?.spotState?.balances,
    lighterAccountList,
    lighterMainAccountInfo?.account_index,
    lighterMainAccountInfo?.available_balance,
    wallet?.ethereumMainAddress,
  ]);

  return (
    <div
      className={cn(
        'flex w-full flex-1 flex-col gap-2 overflow-hidden',
        'border-white-100 bg-card-gradient rounded-xl border',
        className,
      )}
    >
      <TradingTableInner
        loading={false}
        error={null}
        data={data}
        columns={columns}
      />
    </div>
  );
};

export default AccountTable;
