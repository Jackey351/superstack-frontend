import { useQueryAssetsByIds } from '@/app/margin/hooks/useQueryAssetsByIds';
import {
  hyperPerpsUsdcAtom,
  hyperSpotUsdcAtom,
} from '@/components/ActiveWallet/atoms';
import DisplayNumber from '@/components/DisplayNumber';
import Tooltip from '@/components/Tooltip';
import { useAllVaultPositions } from '@/context/vault/useAllVaultPositions';
import { useActiveWallet } from '@/context/wallet';
import { cn } from '@/lib/utils';
import StakingIcon from '@/public/validator.svg';
import VaultIcon from '@/public/vault.svg';
import dayjs from 'dayjs';
import { atom, useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useMemo } from 'react';
import { AccountMode } from 'superstack-wallet-sdk';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell } from '../../cells/BasicText';
import { TokenNameCell } from '../../cells/TokenName';
import { usePositionDataSource } from '../../datasource/spot/usePositionDataSource';
import { SpotActionCell } from './SpotActionCell';
import { SpotPnlCell } from './SpotPnlCell';
import { PositionItem } from './useBalanceTable';
import { VaultActionCell } from './VaultActionCell';

const hyperUsdcPositionsAtom = atom((get) => {
  const usdcSpotToken = get(hyperSpotUsdcAtom);
  const usdcPerpsToken = get(hyperPerpsUsdcAtom);
  if (!usdcSpotToken || !usdcPerpsToken) return null;
  if (usdcSpotToken.amountUSD === '0') return [];
  return [
    {
      coin: (
        <TokenNameCell
          symbol={'USDC (Spot)'}
          chain={'hypercore'}
          imageUrl={usdcSpotToken.imageUrl}
        />
      ),
      amountInUsd: usdcSpotToken?.displayAmount,
      amountInNative: usdcSpotToken?.amountUSD,
      availableAmountInNative: usdcSpotToken?.withdrawable,
      withdrawableAmountInNative: usdcSpotToken?.displayAmount,
      type: 'spot',
    },
    {
      coin: (
        <TokenNameCell
          symbol={'USDC (Perps)'}
          chain={'hypercore'}
          imageUrl={usdcSpotToken.imageUrl}
        />
      ),
      amountInUsd: usdcPerpsToken?.displayAmount,
      amountInNative: usdcPerpsToken?.amountUSD,
      availableAmountInNative: usdcPerpsToken?.displayAmount,
      withdrawableAmountInNative: usdcPerpsToken?.withdrawable,
      type: 'perps',
    },
  ];
});

const useHyperUsdcPositionsData = (
  availableToWithdrawMap: Record<string, number>,
) => {
  const hyperUsdcPositions = useAtomValue(hyperUsdcPositionsAtom);
  const t = useTranslations();

  return useMemo(() => {
    const usdcAvailableToWithdraw = availableToWithdrawMap['USDC'];

    return hyperUsdcPositions?.map((item) => ({
      ...item,
      amountInNative: (
        <BasicNumberCell
          amount={Number(item.amountInNative ?? 0)}
          decimalsCount="all"
          align="left"
        />
      ),
      availableAmountInNative:
        item.type === 'spot' ? (
          usdcAvailableToWithdraw !== undefined ? (
            <Tooltip
              trigger={
                <div className="cursor-pointer underline decoration-slate-500 decoration-dashed decoration-1 underline-offset-4">
                  <DisplayNumber
                    amount={item.availableAmountInNative ?? 0}
                    className={cn(
                      'flex w-full items-center gap-1 text-right text-xs',
                      'justify-start',
                    )}
                  />
                </div>
              }
            >
              <div>
                {t('available_to_withdraw_tooltip', {
                  amount: new Intl.NumberFormat('en-US', {
                    maximumFractionDigits: 10,
                  }).format(usdcAvailableToWithdraw),
                  symbol: 'USDC',
                })}
              </div>
            </Tooltip>
          ) : (
            <BasicNumberCell
              amount={Number(item.availableAmountInNative ?? 0)}
              decimalsCount="all"
              align="left"
            />
          )
        ) : (
          <div>
            <Tooltip
              trigger={
                <div className="cursor-pointer underline decoration-slate-500 decoration-dashed decoration-1 underline-offset-4">
                  <DisplayNumber
                    amount={item.availableAmountInNative ?? 0}
                    className={cn(
                      'flex w-full items-center gap-1 text-right text-xs',
                      'justify-start',
                    )}
                  />
                </div>
              }
            >
              <div>
                {t('Tradable_amount_tooltip', {
                  amount: item.withdrawableAmountInNative ?? 0,
                })}
              </div>
            </Tooltip>
          </div>
        ),
      amountInUsd: (
        <BasicNumberCell
          amount={Number(item.amountInUsd ?? 0)}
          prefix="$"
          decimalsCount={2}
          align="left"
        />
      ),
      pnl: <div className="text-slate-500">-</div>,
      actions: null,
    })) as PositionItem[];
  }, [hyperUsdcPositions, t, availableToWithdrawMap]);
};

const useSpotPositionsData = (
  availableToWithdrawMap: Record<string, number>,
) => {
  const t = useTranslations();
  const {
    positionData: spotPositionData,
    positionLoading: spotPositionsLoading,
  } = usePositionDataSource();

  const data = useMemo(() => {
    return spotPositionData.map((position) => {
      const availableToWithdraw = availableToWithdrawMap[position.symbol];
      const hasAvailableToWithdraw = availableToWithdraw !== undefined;

      return {
        coin: (
          <TokenNameCell
            symbol={position.displaySymbol}
            chain={position.chain}
            onClick={position.onClick}
            imageUrl={position.imageUrl}
          />
        ),
        amountInNative: (
          <BasicNumberCell
            amount={position.amountInNative ?? 0}
            decimalsCount="all"
            align="left"
          />
        ),
        availableAmountInNative: hasAvailableToWithdraw ? (
          <Tooltip
            trigger={
              <div className="cursor-pointer underline decoration-slate-500 decoration-dashed decoration-1 underline-offset-4">
                <DisplayNumber
                  amount={position.withdrawableAmountInNative ?? 0}
                  className={cn(
                    'flex w-full items-center gap-1 text-right text-xs',
                    'justify-start',
                  )}
                />
              </div>
            }
          >
            <div>
              {t('available_to_withdraw_tooltip', {
                amount: new Intl.NumberFormat('en-US', {
                  maximumFractionDigits: 10,
                }).format(availableToWithdraw),
                symbol: position.displaySymbol,
              })}
            </div>
          </Tooltip>
        ) : (
          <BasicNumberCell
            amount={position.withdrawableAmountInNative ?? 0}
            decimalsCount="all"
            align="left"
          />
        ),
        amountInUsd: (
          <BasicNumberCell
            amount={position.amountInUsd ?? 0}
            prefix="$"
            decimalsCount={2}
            align="left"
          />
        ),
        pnl: <SpotPnlCell row={position} />,
        actions: <SpotActionCell row={position} />,
      };
    });
  }, [spotPositionData, availableToWithdrawMap, t]);

  return useMemo(() => {
    return {
      data,
      isLoading: spotPositionsLoading,
    };
  }, [data, spotPositionsLoading]);
};

const useVaultPositionsData = () => {
  const t = useTranslations();
  const { data: _vaultPositionsData, isLoading: vaultPositionsLoading } =
    useAllVaultPositions();
  const { wallet } = useActiveWallet();

  // remove hype token from the list
  const data = useMemo(() => {
    return _vaultPositionsData.map((item) => {
      const days = item?.lockedUntilTimestamp
        ? Math.round(
            dayjs(item?.lockedUntilTimestamp).diff(dayjs(), 'day', true),
          )
        : null;
      return {
        coin: (
          <Link href={item.href} className="flex items-center gap-2">
            <div className="flex size-5 items-center justify-center rounded-full bg-white/10">
              {item.icon ? (
                item.icon
              ) : item.type === 'vault' ? (
                <VaultIcon className="size-4" />
              ) : (
                <StakingIcon className="size-3.5" />
              )}
            </div>
            <BasicTextCell
              text={item.name}
              align="left"
              className="font-sans text-sm!"
            />
          </Link>
        ),
        amountInNative: item.amount ? (
          <BasicNumberCell amount={item.amount} align="left" />
        ) : (
          <div className="text-slate-500">-</div>
        ),
        availableAmountInNative:
          item.lockedUntilTimestamp &&
          Date.now() < item.lockedUntilTimestamp ? (
            <Tooltip
              trigger={
                <div className="cursor-pointer underline decoration-slate-500 decoration-dashed decoration-1 underline-offset-4">
                  <BasicNumberCell amount={item.availableAmount} align="left" />
                </div>
              }
            >
              <div>
                {t(
                  item.type === 'validator'
                    ? 'unstake_info'
                    : 'vault_withdraw_info',
                  {
                    datetime: dayjs(item.lockedUntilTimestamp).format(
                      'MM/DD/YYYY HH:mm:ss',
                    ),
                    days: days ?? 0,
                  },
                )}
              </div>
            </Tooltip>
          ) : item.amount ? (
            <BasicNumberCell amount={item.availableAmount} align="left" />
          ) : (
            <div className="text-slate-500">-</div>
          ),
        amountInUsd: item.amountInUSD ? (
          <BasicNumberCell amount={item.amountInUSD} prefix="$" align="left" />
        ) : (
          <div className="text-slate-500">-</div>
        ),
        pnl:
          item.pnlAllTime === undefined ? (
            <div className="text-slate-500">-</div>
          ) : (
            <BasicNumberCell
              amount={item.pnlAllTime ?? 0}
              prefix="$"
              colored
              showSign={true}
              align="left"
            />
          ),
        actions:
          item.type !== 'token' ? (
            <VaultActionCell row={item} wallet={wallet} />
          ) : null,
      };
    });
  }, [_vaultPositionsData, wallet, t]);

  return useMemo(() => {
    return {
      data,
      isLoading: vaultPositionsLoading,
    };
  }, [data, vaultPositionsLoading]);
};

export const useBalanceTableData = () => {
  const { wallet } = useActiveWallet();
  const isUnifiedMode = wallet?.accountMode === AccountMode.Unified;
  const { data: assetsData } = useQueryAssetsByIds({
    accountId: wallet?.ethereumAddress,
    enabled: isUnifiedMode,
  });

  const availableToWithdrawMap = useMemo(() => {
    if (!isUnifiedMode) return {};
    const collaterals = assetsData?.assets?.[0]?.collaterals ?? [];
    const map: Record<string, number> = {};
    for (const c of collaterals) {
      map[c.symbol] = c.available_to_withdraw;
    }
    return map;
  }, [assetsData, isUnifiedMode]);

  const spotBalanceData = useSpotPositionsData(availableToWithdrawMap);
  const vaultPositionsData = useVaultPositionsData();
  const hyperUsdcPositionsData = useHyperUsdcPositionsData(
    availableToWithdrawMap,
  );

  const combinedBalanceData = useMemo(() => {
    return [
      ...(hyperUsdcPositionsData || []),
      ...spotBalanceData.data,
      ...vaultPositionsData.data,
    ];
  }, [hyperUsdcPositionsData, spotBalanceData.data, vaultPositionsData.data]);

  return useMemo(() => {
    return {
      balanceData: combinedBalanceData,
      balanceLoading: spotBalanceData.isLoading || vaultPositionsData.isLoading,
      // hyperUsdcPositionsData.isLoading,
    };
  }, [
    combinedBalanceData,
    spotBalanceData.isLoading,
    vaultPositionsData.isLoading,
  ]);
};
