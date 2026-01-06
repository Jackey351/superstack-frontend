import React, { ReactNode, useCallback } from 'react';
import ArrowBackIcon from '@/public/wallet/arrow_back.svg';
import ExternalLinkIcon from '@/public/external_link.svg';
// import SolIcon from '@/public/sol_black_bg.webp';
// import HyperliquidIcon from '@/public/hyperliquid.webp';
import { ActivityItem } from '@/api/activity';
import { useLocation, useNavigate } from 'react-router';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import {
  formatTokenAddressOrSymbol,
  isValidEvmTxHash,
  isValidSolanaTxSig,
} from '@/lib/utils';
import TokenAvatar from './TokenAvatar';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/components/DisplayNumber';
import { useTranslations } from 'next-intl';
import numeral from 'numeral';
import AddressDropDownMenu from '@/components/AddressDropDownMenu';
import { isAddress as isSolanaAddress } from '@solana/kit';
import { isAddress as isEVMAddress } from 'viem';
import { useActiveWallet } from '@/context/wallet';
import { useMisc } from '@/hooks/use-misc';
import SolIcon from '@/components/SolIcon';
import IconArbitrum from '@/public/icon-arbitrum.svg';
import IconBase from '@/public/icon-base.svg';
import IconEthereum from '@/public/icon-ethereum.svg';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import CopyIcon from '@/components/CopyIcon';
import { useVault } from '@/hooks/use-vault';
import numbro from 'numbro';

export const activityTypeMap = {
  sub_account_transfer: 'Transfer',
  vault_deposit: 'Vault Deposit',
  vault_withdraw: 'Vault Withdraw',
  vault_create: 'Vault Create',
  transfer: 'Transfer',
  receive: 'Received',
  send: 'Sent',
  limit_order: 'Limit Order',
  swap: 'Swapped',
  perp_trade: 'Perps Trade',
  spot_trade: 'Spot Trade',
  margin_change: 'Margin Change',
  stake: 'Stake',
  unstake: 'Unstake',
  borrow: 'Borrow',
  repay: 'Repay',
  add_margin: 'Add Margin',
  liquidation: 'Liquidation',
  // mint: 'minted',
};

export const categoryMap = {
  sub_account_transfer: 'Transfer',
  vault_deposit: 'Vault Deposit',
  vault_withdraw: 'Vault Withdraw',
  vault_create: 'Create Vault',
  deposit: 'Deposit',
  withdraw: 'Withdraw',
  transfer: 'Transfer',
  spot_trade: 'Spot Trade',
  perp_trade: 'Perps Trade',
  open_position: 'Open Position',
  close_position: 'Close Position',
  margin_increase: 'Margin Increase',
  margin_decrease: 'Margin Decrease',
  margin_adjustment: 'Margin Adjustment',
  leverage_adjustment: 'Leverage Adjustment',
  margin_mode_change: 'Margin Mode Change',
  market_buy: 'Buy',
  market_sell: 'Sell',
  trade: 'Trade',
  swap: 'Convert',
  limit_sell: 'Sell',
  buy: 'Buy',
  sell: 'Sell',
  stake: 'Stake',
  unstake: 'Unstake',
  borrow: 'Borrow',
  repay: 'Repay',
  add_margin: 'Add Margin',
  liquidation: 'Liquidation',
};
const ActivityDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const activity = location.state?.activity as ActivityItem;
  const t = useTranslations();
  const { wallet, hyperliquidSubAccounts } = useActiveWallet();
  const { accountName } = useMisc();
  const {
    vault: { vaultList },
    stake: { validatorsList },
  } = useVault();

  const getAddressName = useCallback(
    (address: string) => {
      if (wallet?.ethereumMainAddress === address) {
        return `${accountName} (${t('Master')})`;
      }
      const subAccount = hyperliquidSubAccounts.find(
        (subAccount: { subAccountUser: string }) =>
          subAccount.subAccountUser === address,
      );
      if (subAccount) {
        return subAccount.name;
      }
      return address;
    },
    [accountName, hyperliquidSubAccounts, t, wallet?.ethereumMainAddress],
  );

  const fromAddressName = getAddressName(activity.from_address ?? '');
  const toAddressName = getAddressName(activity.to_address ?? '');

  return (
    <div className="mx-auto min-h-screen w-full max-w-sm px-[14px] py-[23px] text-white">
      <div className="flex justify-between">
        <div className="cursor-pointer p-1" onClick={() => navigate(-1)}>
          <ArrowBackIcon />
        </div>
        <div className="text-slate-50">
          {t(
            (activity.category === 'transfer'
              ? activityTypeMap[activity.activity_type]
              : activity.category === 'trade'
                ? activity?.metadata?.trade_type === 'MarketSell'
                  ? 'Sell'
                  : activity?.metadata?.event_type === 'cancel_order'
                    ? activity.metadata.order_direction === 'buy'
                      ? 'Limit Buy (Canceled)'
                      : 'Limit Sell (Canceled)'
                    : activity?.metadata?.event_type === 'create_order'
                      ? activity.metadata.order_direction === 'buy'
                        ? 'Limit Buy (Open)'
                        : 'Limit Sell (Open)'
                      : activity?.metadata?.event_type === 'trade'
                        ? activity.metadata.trade_direction === 'buy'
                          ? 'Limit Buy (Filled)'
                          : 'Limit Sell (Filled)'
                        : activity?.metadata?.trade_type === 'MarketBuy'
                          ? 'Buy'
                          : ''
                : activity.category !== 'perp_trade'
                  ? categoryMap[activity.category]
                  : activity?.metadata?.direction?.includes('Open') ||
                      activity?.metadata?.dir?.includes('Open') ||
                      activity?.metadata?.position_action?.includes('Open')
                    ? categoryMap['open_position']
                    : activity?.metadata?.direction?.includes('Close') ||
                        activity?.metadata?.dir?.includes('Close') ||
                        activity?.metadata?.position_action?.includes('Close')
                      ? categoryMap['close_position']
                      : categoryMap[activity.category]) ?? '',
          )}
        </div>
        <div className="w-6"></div>
      </div>

      {/* Main Content */}
      <div className="px-2 pt-8">
        {/* Token Logo */}
        {(activity.activity_type !== 'limit_order' ||
          activity.metadata?.from_address ||
          activity.metadata?.to_address) && (
          <div className="mb-5 flex justify-center">
            <TokenAvatar activity={activity} />
          </div>
        )}

        {/* Amount or Symbol */}
        {(activity.activity_type !== 'limit_order' ||
          activity.metadata?.from_address ||
          activity.metadata?.to_address) && (
          <div className="mb-5 text-center">
            <div className="text-[28px]">
              {
                // ['borrow', 'repay'].includes(activity.activity_type) ? (
                //   <div className="flex flex-col items-center">
                //     <div className={cn('text-[28px] text-green-400')}>
                //       +
                //       {formatNumber({
                //         amount:
                //           activity.activity_type === 'borrow'
                //             ? (activity.metadata?.borrowed_amount ?? 0)
                //             : (activity.metadata?.collateral_assets?.[
                //                 CollateralAsset.HypercoreSpotBTC
                //               ] ?? 0),
                //         thousandSeparated: true,
                //       })}{' '}
                //       {activity.activity_type === 'borrow'
                //         ? CREDIT_ASSET_MAP.borrow[
                //             activity.metadata?.borrowed_asset ?? ''
                //           ]
                //         : CREDIT_ASSET_MAP.collateral[
                //             CollateralAsset.HypercoreSpotBTC
                //           ]}
                //     </div>
                //     <div className={cn('text-xl text-slate-400')}>
                //       -
                //       {formatNumber({
                //         amount:
                //           activity.activity_type === 'borrow'
                //             ? (activity.metadata?.new_collateral_assets?.[
                //                 CollateralAsset.HypercoreSpotBTC
                //               ] ?? 0)
                //             : (activity.metadata?.borrowed_amount ?? 0),
                //         thousandSeparated: true,
                //         optionalMantissa: true,
                //       })}{' '}
                //       {activity.activity_type === 'borrow'
                //         ? CREDIT_ASSET_MAP.collateral[
                //             CollateralAsset.HypercoreSpotBTC
                //           ]
                //         : CREDIT_ASSET_MAP.borrow[
                //             activity.metadata?.borrowed_asset ?? ''
                //           ]}
                //     </div>
                //   </div>
                // ) : ['add_margin'].includes(activity.activity_type) ? (
                //   <div className="flex flex-col items-center">
                //     <div className={cn('text-xl text-slate-400')}>
                //       -
                //       {formatNumber({
                //         amount:
                //           activity.metadata?.added_collateral_assets?.[
                //             CollateralAsset.HypercoreSpotBTC
                //           ] ?? 0,
                //         optionalMantissa: true,
                //       })}{' '}
                //       {
                //         CREDIT_ASSET_MAP.collateral[
                //           CollateralAsset.HypercoreSpotBTC
                //         ]
                //       }
                //     </div>
                //   </div>
                // ) : ['liquidation'].includes(activity.activity_type) ? (
                //   <div className="flex flex-col items-center">
                //     <div className={cn('text-xl text-slate-400')}>
                //       -
                //       {formatNumber({
                //         amount:
                //           activity.metadata?.collateral_assets?.[
                //             CollateralAsset.HypercoreSpotBTC
                //           ] ?? 0,
                //         optionalMantissa: true,
                //       })}{' '}
                //       {
                //         CREDIT_ASSET_MAP.collateral[
                //           CollateralAsset.HypercoreSpotBTC
                //         ]
                //       }
                //     </div>
                //   </div>
                // ) :
                activity.activity_type === 'sub_account_transfer' ? (
                  <div className="">
                    {formatNumber({
                      amount:
                        Number(activity.token_ui_amount ?? 0) -
                        Number(activity.fee ?? 0),
                      trimMantissa: true,
                      decimalsCount: activity.token_decimals ?? 6,
                    })}{' '}
                    {activity.token_symbol}
                    {activity.token_symbol === 'USDC'
                      ? activity.metadata?.transfer_type ===
                        'sub_account_transfer'
                        ? '(Perps)'
                        : '(Crypto)'
                      : ''}
                  </div>
                ) : ['vault_create', 'vault_deposit', 'stake'].includes(
                    activity.activity_type,
                  ) ? (
                  <div className="text-slate-400">
                    {formatNumber({
                      amount: Number(activity.token_ui_amount ?? 0),
                      trimMantissa: true,
                      decimalsCount: activity.token_decimals ?? 6,
                    })}{' '}
                    {activity.token_symbol}
                  </div>
                ) : ['vault_withdraw', 'unstake'].includes(
                    activity.activity_type,
                  ) ? (
                  <div className="text-slate-400">
                    {formatNumber({
                      amount: Number(
                        (() => {
                          if (
                            activity.activity_type === 'vault_withdraw' &&
                            activity.metadata?.event_type ===
                              'vault_withdrawal_processed'
                          ) {
                            return activity.base_ui_amount ?? 0;
                          }
                          return activity.token_ui_amount ?? 0;
                        })(),
                      ),
                      trimMantissa: true,
                      decimalsCount: activity.token_decimals ?? 6,
                    })}{' '}
                    {(() => {
                      if (
                        activity.activity_type === 'vault_withdraw' &&
                        activity.metadata?.event_type ===
                          'vault_withdrawal_processed'
                      ) {
                        return activity.base_symbol ?? activity.base_mint ?? '';
                      }
                      return activity.token_symbol ?? activity.token_mint ?? '';
                    })()}
                  </div>
                ) : activity.activity_type === 'receive' ||
                  activity.category === 'deposit' ? (
                  <div className="text-green-400">
                    +
                    {formatNumber({
                      amount:
                        numeral(
                          (activity.token_ui_amount || activity.usd_value) ?? 0,
                        )
                          .subtract(activity.fee ?? 0)
                          .value() ?? 0,
                      optionalMantissa: true,
                    })}{' '}
                    {formatTokenAddressOrSymbol(
                      activity.token_symbol ?? activity.token_mint ?? '',
                    )}
                  </div>
                ) : activity.activity_type === 'send' ||
                  activity.category === 'withdraw' ? (
                  <div className="text-white">
                    -
                    {formatNumber({
                      amount:
                        numeral(activity.token_ui_amount ?? 0)
                          .add(activity.fee ?? 0)
                          .value() ?? 0,
                      optionalMantissa: true,
                    })}{' '}
                    {formatTokenAddressOrSymbol(
                      activity.token_symbol ?? activity.token_mint ?? '',
                    )}
                  </div>
                ) : activity.activity_type === 'spot_trade' &&
                  activity.order_type !== 'limit' ? (
                  <div className="flex flex-col items-center justify-center">
                    {(((activity?.metadata?.trade_type === 'MarketSell' ||
                      activity.category === 'sell' ||
                      activity.category === 'buy') &&
                      activity.buy_amount) ||
                      activity.token_ui_amount) && (
                      <div
                        className={`text-right ${
                          activity.category === 'market_sell' ||
                          activity.category === 'sell' ||
                          activity.metadata?.trade_type === 'MarketSell'
                            ? 'text-slate-400'
                            : 'text-green-400'
                        }`}
                      >
                        {activity.category === 'market_sell' ||
                        activity.category === 'sell' ||
                        activity.metadata?.trade_type === 'MarketSell'
                          ? '-'
                          : '+'}
                        {formatNumber({
                          amount:
                            numeral(
                              activity?.metadata?.trade_type === 'MarketSell'
                                ? (activity.buy_amount ?? 0)
                                : (activity.token_ui_amount ??
                                    (activity.price &&
                                      activity.usd_value &&
                                      numeral(activity.usd_value).divide(
                                        activity.price,
                                      )) ??
                                    0),
                            )
                              .subtract(
                                activity.metadata?.trade_type ===
                                  'MarketSell' ||
                                  activity.metadata?.trade_type ===
                                    'MarketBuy' ||
                                  activity.metadata?.trade_type === 'spot' ||
                                  activity.category === 'sell' ||
                                  activity.category === 'buy'
                                  ? 0
                                  : (activity.fee ?? 0),
                              )
                              .value() ?? 0,
                          optionalMantissa: true,
                        })}{' '}
                        {activity?.metadata?.trade_type === 'MarketSell'
                          ? formatTokenAddressOrSymbol(activity.buy_token)
                          : formatTokenAddressOrSymbol(
                              activity.token ?? activity.token_symbol,
                            )}
                      </div>
                    )}
                    {(((activity?.metadata?.trade_type === 'MarketSell' ||
                      activity.category === 'sell' ||
                      activity?.metadata?.trade_type === 'MarketBuy' ||
                      activity.category === 'buy') &&
                      activity.sell_amount &&
                      activity.sell_token) ||
                      activity.usd_value) && (
                      <div
                        className={`text-right text-base ${
                          activity.category === 'market_sell' ||
                          activity.category === 'sell' ||
                          activity.metadata?.trade_type === 'MarketSell'
                            ? 'text-green-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {activity.category === 'market_sell' ||
                        activity.category === 'sell' ||
                        activity.metadata?.trade_type === 'MarketSell'
                          ? '+'
                          : '-'}
                        {formatNumber({
                          amount:
                            numeral(
                              activity?.metadata?.trade_type === 'MarketSell' ||
                                activity?.metadata?.trade_type === 'MarketBuy'
                                ? activity.sell_amount
                                : activity.usd_value,
                            )
                              // .add(activity.fee ?? 0)
                              .value() ?? 0,
                          optionalMantissa: true,
                        })}{' '}
                        {activity?.metadata?.trade_type === 'MarketSell' ||
                        activity?.metadata?.trade_type === 'MarketBuy'
                          ? formatTokenAddressOrSymbol(activity.sell_token)
                          : 'USDC'}
                      </div>
                    )}
                  </div>
                ) : activity.activity_type === 'spot_trade' &&
                  activity.order_type === 'limit' ? (
                  <>
                    {activity.metadata?.event_type === 'create_order' && (
                      <div className={`text-[28px] ${'text-slate-400'}`}>
                        -
                        {formatNumber({
                          amount:
                            numeral(activity?.sell_amount)
                              // .add(activity.fee ?? 0)
                              .value() ?? 0,
                          optionalMantissa: true,
                        })}{' '}
                        {formatTokenAddressOrSymbol(activity.sell_token)}
                      </div>
                    )}
                    {activity.metadata?.event_type === 'trade' && (
                      <div className={`text-[28px] ${'text-green-400'}`}>
                        +
                        {formatNumber({
                          amount:
                            numeral(activity?.buy_amount)
                              // .subtract(activity.fee ?? 0)
                              .value() ?? 0,
                          optionalMantissa: true,
                        })}{' '}
                        {formatTokenAddressOrSymbol(activity.buy_token)}
                      </div>
                    )}
                    {activity.metadata?.event_type === 'cancel_order' && (
                      <div className={`text-[28px] ${'text-green-400'}`}>
                        +
                        {formatNumber({
                          amount:
                            numeral(activity?.sell_amount)
                              // .subtract(activity.fee ?? 0)
                              .value() ?? 0,
                          optionalMantissa: true,
                        })}{' '}
                        {formatTokenAddressOrSymbol(activity.sell_token)}
                      </div>
                    )}
                  </>
                ) : activity.activity_type === 'perp_trade' ? (
                  <div
                    className={`flex items-center justify-center gap-2 ${activity.category === 'close_position' || activity?.metadata?.direction?.includes('Close') || activity?.metadata?.dir?.includes('Close') || activity?.metadata?.position_action?.includes('Close') || activity?.metadata?.trade_type === 'MarketSell' ? 'text-green-400' : 'text-slate-50'}`}
                  >
                    {activity.category === 'open_position' ||
                    activity?.category === 'market_buy' ||
                    activity?.metadata?.trade_type === 'MarketBuy' ||
                    (activity?.category !== 'close_position' &&
                      activity?.category !== 'market_sell' &&
                      activity?.metadata?.trade_type !== 'MarketSell' &&
                      (activity?.metadata?.direction?.includes('Open') ||
                        activity?.metadata?.dir?.includes('Open') ||
                        activity?.metadata?.position_action?.includes('Open')))
                      ? '-'
                      : '+'}
                    {formatNumber({
                      amount:
                        activity?.metadata?.trade_type === 'MarketBuy' ||
                        activity?.metadata?.trade_type === 'MarketSell'
                          ? (activity.sell_amount ?? 0)
                          : (numeral(activity.usd_value)
                              .divide(activity.leverage?.replace('x', '') ?? 1)
                              .add(activity?.metadata?.closedPnl ?? 0)
                              [
                                activity.category === 'open_position' ||
                                activity?.category === 'market_buy' ||
                                (activity?.category !== 'close_position' &&
                                  activity?.category !== 'market_sell' &&
                                  (activity?.metadata?.direction?.includes(
                                    'Open',
                                  ) ||
                                    activity?.metadata?.dir?.includes('Open') ||
                                    activity?.metadata?.position_action?.includes(
                                      'Open',
                                    )))
                                  ? 'add'
                                  : 'subtract'
                              ](activity.fee ?? 0)
                              .value() ?? 0),
                      optionalMantissa: true,
                    })}{' '}
                    {(activity.side === 'Sell' ||
                    activity?.metadata?.direction === 'Close Long' ||
                    activity?.metadata?.dir === 'Close Long' ||
                    activity?.metadata?.direction === 'Open Short' ||
                    activity?.metadata?.dir === 'Open Short' ||
                    activity?.metadata?.position_action === 'Close Long' ||
                    activity?.metadata?.position_action === 'Open Short'
                      ? formatTokenAddressOrSymbol(activity.buy_token)
                      : formatTokenAddressOrSymbol(activity.sell_token)) ??
                      'USDC'}
                    {/* <ArrowIcon />
                  {activity.buy_token} */}
                  </div>
                ) : activity?.activity_type === 'margin_change' &&
                  activity.change !== undefined ? (
                  <div
                    className={`text-md text-righ ${activity.isPositive ? 'text-green-400' : 'text-slate-400'}`}
                  >
                    {activity.isPositive ? '+' : '-'}
                    {formatNumber({
                      amount: Math.abs(activity.change) ?? 0,
                      optionalMantissa: true,
                    })}{' '}
                    {activity.base_mint}
                  </div>
                ) : activity.category === 'transfer' ? (
                  <div className="flex items-center justify-center gap-2 text-white">
                    {formatNumber({
                      amount:
                        numeral(activity.token_ui_amount ?? 0)
                          .subtract(activity.fee ?? 0)
                          .value() ?? 0,
                      optionalMantissa: true,
                    })}{' '}
                    {formatTokenAddressOrSymbol(
                      activity.token_symbol ?? activity.token_mint,
                    )}
                  </div>
                ) : activity.activity_type === 'swap' ? (
                  <div className="flex flex-col items-center justify-center">
                    {/* {activity.token_symbol ?? activity.token_mint} <ArrowIcon />
                  {activity.base_symbol ?? activity.base_mint} */}
                    <div className={`text-md text-right text-green-400`}>
                      +
                      {formatNumber({
                        amount: activity.buy_amount ?? 0,
                        optionalMantissa: true,
                      })}{' '}
                      {formatTokenAddressOrSymbol(activity.buy_token)}
                      {!activity.from_address &&
                        !activity.to_address &&
                        activity.buy_token === 'USDC' &&
                        activity.metadata?.account_type && (
                          <span className="pb-1 pl-1">{`(${activity.metadata?.account_type === 'perp' ? t('Perps') : t('Spot')})`}</span>
                        )}
                      {activity.from_address &&
                        activity.to_address &&
                        activity.buy_token === 'USDC' &&
                        isEVMAddress(activity.to_address) &&
                        (!activity.metadata?.account_type ||
                        activity.metadata?.account_type === 'perp' ? (
                          <span className="pb-1 pl-1">({t('Perps')})</span>
                        ) : activity.metadata?.account_type === 'spot' ? (
                          <span className="pb-1 pl-1">({t('Spot')})</span>
                        ) : null)}
                    </div>
                    <div
                      className={`text-right text-base ${
                        activity.category === 'market_sell' ||
                        activity.metadata?.trade_type === 'MarketSell'
                          ? 'text-green-400'
                          : 'text-slate-400'
                      }`}
                    >
                      -
                      {formatNumber({
                        amount: activity.sell_amount ?? 0,
                        optionalMantissa: true,
                      })}{' '}
                      {formatTokenAddressOrSymbol(activity.sell_token)}
                      {!activity.from_address &&
                        !activity.to_address &&
                        activity.metadata?.account_type && (
                          <span className="pb-1 pl-1">{`(${activity.metadata?.account_type === 'perp' ? t('Spot') : t('Perps')})`}</span>
                        )}
                      {activity.from_address &&
                        activity.to_address &&
                        isEVMAddress(activity.from_address) &&
                        (!activity.metadata?.account_type ||
                        activity.metadata?.account_type === 'perp' ? (
                          <span className="pb-1 pl-1">({t('Perps')})</span>
                        ) : activity.metadata?.account_type === 'spot' ? (
                          <span className="pb-1 pl-1">({t('Spot')})</span>
                        ) : null)}
                    </div>
                  </div>
                ) : null
              }
            </div>
          </div>
        )}

        {/* Transaction Details */}
        <Card className="bg-white-100-gradient border-white-200 rounded-xl px-3 py-[15px]">
          <CardContent className="space-y-3 p-0">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">{t('Date')}</span>
              <span className="text-sm text-slate-50">
                {/* {new Date(Number(`${activity.timestamp}000`)).toLocaleString()} */}
                {new Intl.DateTimeFormat('en-US', {
                  year: '2-digit',
                  month: '2-digit',
                  day: '2-digit',
                }).format(new Date(activity.timestamp * 1000))}{' '}
                {new Intl.DateTimeFormat('zh-CN', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                  hour12: false,
                }).format(new Date(activity.timestamp * 1000))}
              </span>
            </div>
            {['borrow'].includes(activity.activity_type) && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{t('LTV')}</span>
                <span className="text-sm text-slate-50">
                  {numbro(activity.metadata?.current_ltv ?? 0).format({
                    mantissa: 2,
                    thousandSeparated: true,
                    output: 'percent',
                  })}
                </span>
              </div>
            )}
            {/* {['add_margin'].includes(activity.activity_type) && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {t('Total Margin')}
                  </span>
                  <span className="text-sm text-slate-50">
                    {numbro(
                      activity.metadata?.total_collateral_assets?.[
                        CollateralAsset.HypercoreSpotBTC
                      ] ?? 0,
                    ).format({
                      thousandSeparated: true,
                    })}
                    {' BTC'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {t('LTV After')}
                  </span>
                  <span className="text-sm text-slate-50">
                    {numbro(activity.metadata?.current_ltv ?? 0).format({
                      mantissa: 2,
                      thousandSeparated: true,
                      output: 'percent',
                    })}
                  </span>
                </div>
              </>
            )}
            {['liquidation'].includes(activity.activity_type) && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {t('Remaning Debt')}
                  </span>
                  <span className="text-sm text-slate-50">
                    {numbro(
                      activity.metadata?.remaining_collateral_assets?.[
                        CollateralAsset.HypercoreSpotBTC
                      ] ?? 0,
                    ).format({
                      thousandSeparated: true,
                    })}
                    {' BTC'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {t('LTV After')}
                  </span>
                  <span className="text-sm text-slate-50">
                    {typeof activity.metadata?.current_ltv === 'number'
                      ? numbro(activity.metadata?.current_ltv).format({
                          mantissa: 2,
                          thousandSeparated: true,
                          output: 'percent',
                        })
                      : '-'}
                  </span>
                </div>
              </>
            )} */}
            {(((activity.activity_type === 'receive' ||
              activity.category === 'deposit') &&
              activity.metadata?.from_address) ||
              ((activity.activity_type === 'send' ||
                activity.category === 'withdraw') &&
                activity.metadata?.to_address) ||
              (activity.activity_type === 'limit_order' &&
                activity.metadata?.to_address)) && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  {t(
                    activity.activity_type === 'receive' ||
                      activity.category === 'deposit'
                      ? 'From'
                      : 'To',
                  )}{' '}
                </span>
                <span className="text-sm text-slate-50">
                  <AddressDropDownMenu
                    address={
                      (activity.activity_type === 'receive' ||
                      activity.category === 'deposit'
                        ? activity.metadata?.from_address
                        : activity.metadata?.to_address) ?? ''
                    }
                    dropdownMenuContentClassName="pl-2"
                  />
                </span>
              </div>
            )}
            {activity.activity_type === 'swap' &&
              activity.from_address &&
              activity.to_address &&
              ((isSolanaAddress(activity.from_address) &&
                isEVMAddress(activity.to_address)) ||
                (isEVMAddress(activity.from_address) &&
                  isSolanaAddress(activity.to_address))) && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">{t('From')}</span>
                    <div className="flex items-center gap-2">
                      {isSolanaAddress(activity.from_address) ? (
                        <>
                          {/* <Image
                            src={SolIcon}
                            alt={'sol'}
                            className="size-[14px]"
                          /> */}
                          <SolIcon className="size-[14px]" />
                          <span className="text-sm text-slate-50">Solana</span>
                        </>
                      ) : (
                        <>
                          {/* <Image
                            src={HyperliquidIcon}
                            alt={'hype'}
                            className="size-[14px]"
                          /> */}
                          <HyperliquidIcon className="size-[14px]" />
                          <span className="text-sm text-slate-50">
                            {
                              activity.chain === 1 ? 'HyperCore' : 'HyperCore'
                              // 'HyperEVM'
                            }
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">{t('To')}</span>
                    <div className="flex items-center gap-2">
                      {isSolanaAddress(activity.to_address) ? (
                        <>
                          {/* <Image
                            src={SolIcon}
                            alt={'sol'}
                            className="size-[14px]"
                          /> */}
                          <SolIcon className="size-[14px]" />
                          <span className="text-sm text-slate-50">Solana</span>
                        </>
                      ) : (
                        <>
                          {/* <Image
                            src={HyperliquidIcon}
                            alt={'hype'}
                            className="size-[14px]"
                          /> */}
                          <HyperliquidIcon className="size-[14px]" />
                          <span className="text-sm text-slate-50">
                            {
                              activity.chain === 1 ? 'HyperCore' : 'HyperCore'
                              // 'HyperEVM'
                            }
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            {['vault_create', 'vault_deposit', 'stake'].includes(
              activity.activity_type,
            ) && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{t('From')}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-50">
                      {accountName} ({t('Master')})
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{t('To')}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-50">
                      {(() => {
                        let toAddressName: ReactNode = '';
                        if (
                          ['vault_create', 'vault_deposit'].includes(
                            activity.activity_type,
                          )
                        ) {
                          if (activity.metadata?.vault_type === 'Hyperbeat') {
                            toAddressName = activity.metadata?.vault_name;
                          } else {
                            toAddressName = vaultList.data.find(
                              (vault) =>
                                vault.summary.vaultAddress ===
                                activity.metadata?.vault,
                            )?.summary.name;
                          }
                        } else {
                          toAddressName = validatorsList.data.find(
                            (validator) =>
                              validator.validator ===
                              activity.metadata?.validator,
                          )?.name;
                        }
                        return toAddressName;
                      })()}
                    </span>
                  </div>
                </div>
              </>
            )}
            {['vault_withdraw', 'unstake'].includes(activity.activity_type) && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{t('From')}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-50">
                      {(() => {
                        let toAddressName: ReactNode = '';
                        if (
                          ['vault_withdraw'].includes(activity.activity_type)
                        ) {
                          if (activity.metadata?.vault_type === 'Hyperbeat') {
                            toAddressName = activity.metadata?.vault_name;
                          } else {
                            toAddressName = vaultList.data.find(
                              (vault) =>
                                vault.summary.vaultAddress ===
                                activity.metadata?.vault,
                            )?.summary.name;
                          }
                        } else {
                          toAddressName = validatorsList.data.find(
                            (validator) =>
                              validator.validator ===
                              activity.metadata?.validator,
                          )?.name;
                        }
                        return toAddressName;
                      })()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{t('To')}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-50">
                      {accountName} ({t('Master')})
                    </span>
                  </div>
                </div>
              </>
            )}
            {activity.activity_type === 'sub_account_transfer' &&
              activity.from_address &&
              activity.to_address && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">{t('From')}</span>
                    <div className="flex items-center gap-2">
                      <HyperliquidIcon className="size-[14px]" />
                      <span className="text-sm text-slate-50">
                        {fromAddressName}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">{t('To')}</span>
                    <div className="flex items-center gap-2">
                      <HyperliquidIcon className="size-[14px]" />
                      <span className="text-sm text-slate-50">
                        {toAddressName}
                      </span>
                    </div>
                  </div>
                </>
              )}
            {((activity.activity_type === 'swap' &&
              ((activity.from_address &&
                activity.to_address &&
                ((isSolanaAddress(activity.from_address) &&
                  isSolanaAddress(activity.to_address)) ||
                  (isEVMAddress(activity.from_address) &&
                    isEVMAddress(activity.to_address)))) ||
                (!activity.from_address && !activity.to_address))) ||
              (activity.activity_type !== 'swap' &&
                ![
                  'vault_create',
                  'vault_deposit',
                  'vault_withdraw',
                  'borrow',
                  'repay',
                  'add_margin',
                  'liquidation',
                ].includes(activity.activity_type) &&
                ((activity.category !== 'margin_mode_change' &&
                  activity.category !== 'perp_trade') ||
                  activity?.metadata?.direction?.includes('Open') ||
                  activity?.metadata?.dir?.includes('Open') ||
                  activity?.metadata?.position_action?.includes('Open') ||
                  activity?.metadata?.direction?.includes('Close') ||
                  activity?.metadata?.dir?.includes('Close') ||
                  activity?.metadata?.position_action?.includes('Close')))) && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{t('Network')}</span>
                <div className="flex items-center gap-2">
                  {activity.category === 'deposit' ||
                  activity.category === 'withdraw' ||
                  activity.category === 'swap' ? (
                    <div className="flex items-center gap-2">
                      {activity.from_address &&
                      activity.to_address &&
                      isSolanaAddress(activity.from_address) &&
                      isSolanaAddress(activity.to_address) ? (
                        <>
                          {/* <Image
                            src={SolIcon}
                            alt={'sol'}
                            className="size-[14px]"
                          /> */}
                          <SolIcon className="size-[14px]" />
                          <span className="text-sm text-slate-50">Solana</span>
                        </>
                      ) : (activity.from_address &&
                          activity.to_address &&
                          isEVMAddress(activity.from_address) &&
                          isEVMAddress(activity.to_address)) ||
                        (!activity.from_address && !activity.to_address) ? (
                        <>
                          {/* <Image
                            src={HyperliquidIcon}
                            alt={'hype'}
                            className="size-[14px]"
                          /> */}
                          {activity.metadata?.[
                            activity.category === 'deposit'
                              ? 'bridge_user_network'
                              : 'bridge_target_network'
                          ]?.startsWith('Eth') ? (
                            <IconEthereum className="size-[14px]" />
                          ) : activity.metadata?.[
                              activity.category === 'deposit'
                                ? 'bridge_user_network'
                                : 'bridge_target_network'
                            ]?.startsWith('Base') ? (
                            <IconBase className="size-[14px]" />
                          ) : activity.metadata?.[
                              activity.category === 'deposit'
                                ? 'bridge_user_network'
                                : 'bridge_target_network'
                            ]?.startsWith('Arb') ? (
                            <IconArbitrum className="size-[14px]" />
                          ) : (
                            <HyperliquidIcon className="size-[14px]" />
                          )}
                          <span className="text-sm text-slate-50">
                            {
                              activity.metadata?.[
                                activity.category === 'deposit'
                                  ? 'bridge_user_network'
                                  : 'bridge_target_network'
                              ]?.startsWith('Eth')
                                ? 'Ethereum'
                                : activity.metadata?.[
                                      activity.category === 'deposit'
                                        ? 'bridge_user_network'
                                        : 'bridge_target_network'
                                    ]?.startsWith('Base')
                                  ? 'Base'
                                  : activity.metadata?.[
                                        activity.category === 'deposit'
                                          ? 'bridge_user_network'
                                          : 'bridge_target_network'
                                      ]?.startsWith('Arb')
                                    ? 'Arbitrum'
                                    : activity.chain === 1
                                      ? 'HyperCore'
                                      : 'HyperCore'
                              // 'HyperEVM'
                            }
                          </span>
                        </>
                      ) : (
                        <>
                          {/* <Image
                            src={
                              (activity.from_address &&
                                isSolanaAddress(activity.from_address)) ||
                              activity.chain === 0
                                ? SolIcon
                                : HyperliquidIcon
                            }
                            alt={
                              (activity.from_address &&
                                isSolanaAddress(activity.from_address)) ||
                              activity.chain === 0
                                ? 'sol'
                                : 'hype'
                            }
                            className="size-[14px]"
                          /> */}
                          {(activity.from_address &&
                            isSolanaAddress(activity.from_address)) ||
                          activity.chain === 0 ? (
                            <SolIcon className="size-[14px]" />
                          ) : (
                            <HyperliquidIcon className="size-[14px]" />
                          )}
                          <span className="text-sm text-slate-50">
                            {
                              (activity.from_address &&
                                isSolanaAddress(activity.from_address)) ||
                              activity.chain === 0
                                ? 'Solana'
                                : activity.chain === 1
                                  ? 'HyperCore'
                                  : 'HyperCore'
                              // 'HyperEVM'
                            }
                          </span>
                          <ArrowBackIcon className="rotate-180" />
                          {/* <Image
                            src={
                              (activity.to_address &&
                                isSolanaAddress(activity.to_address)) ||
                              activity.chain === 0
                                ? SolIcon
                                : HyperliquidIcon
                            }
                            alt={
                              (activity.to_address &&
                                isSolanaAddress(activity.to_address)) ||
                              activity.chain === 0
                                ? 'sol'
                                : 'hype'
                            }
                            className="size-[14px]"
                          /> */}
                          {(activity.to_address &&
                            isSolanaAddress(activity.to_address)) ||
                          activity.chain === 0 ? (
                            <SolIcon className="size-[14px]" />
                          ) : (
                            <HyperliquidIcon className="size-[14px]" />
                          )}
                          <span className="text-sm text-slate-50">
                            {
                              (activity.to_address &&
                                isSolanaAddress(activity.to_address)) ||
                              activity.chain === 0
                                ? 'Solana'
                                : activity.chain === 1
                                  ? 'HyperCore'
                                  : 'HyperCore'
                              // 'HyperEVM'
                            }
                          </span>
                        </>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* <Image
                        src={activity.chain === 0 ? SolIcon : HyperliquidIcon}
                        alt={activity.chain === 0 ? 'sol' : 'hype'}
                        className="size-[14px]"
                      /> */}
                      {activity.chain === 0 ? (
                        <SolIcon className="size-[14px]" />
                      ) : (
                        <HyperliquidIcon className="size-[14px]" />
                      )}
                      <span className="text-sm text-slate-50">
                        {
                          activity.chain === 0
                            ? 'Solana'
                            : activity.chain === 1
                              ? 'HyperCore'
                              : 'HyperCore'
                          // 'HyperEVM'
                        }
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {activity.category === 'margin_mode_change' &&
              activity.margin_mode && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{t('Mode')}</span>
                  <span className="text-sm text-slate-50">
                    {t(
                      `${activity.margin_mode.replace(/^./, (char) => char.toUpperCase())} Margin`,
                    )}
                  </span>
                </div>
              )}

            {/* {(activity.activity_type === 'send' ||
              activity.activity_type === 'swap' ||
              activity.category === 'perp_trade') &&
              activity?.fee && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Network Fee</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-50">
                      -
                      {(activity.fee_decimals
                        ? Number(activity.fee) /
                          Number(activity.fee_decimals ?? 6)
                        : activity.fee
                      )?.toLocaleString(undefined, {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 8,
                      })}{' '}
                      {activity.fee_token}
                    </span>
                  </div>
                </div>
              )} */}

            {(activity.activity_type === 'perp_trade' ||
              ((activity.category === 'margin_increase' ||
                activity.category === 'margin_decrease' ||
                activity.category === 'leverage_adjustment') &&
                activity.direction)) && (
              // <Card className="bg-white-200 border-white-200 mt-[13px] rounded-xl px-3 py-[15px]">
              //   <CardContent className="space-y-3 p-0">
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{t('Side')}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-50">
                      {(activity.activity_type === 'perp_trade' ||
                        activity.activity_type === 'spot_trade') &&
                        `${activity.leverage ? activity.leverage : ''} ${t(
                          ((activity.category === 'open_position' ||
                            activity?.metadata?.direction?.includes('Open') ||
                            activity?.metadata?.dir?.includes('Open') ||
                            activity?.metadata?.position_action?.includes(
                              'Open',
                            )) &&
                            (activity?.side === 'Sell' ||
                              activity?.metadata?.side === 'A')) ||
                            ((activity.category === 'close_position' ||
                              activity?.metadata?.direction?.includes(
                                'Close',
                              ) ||
                              activity?.metadata?.dir?.includes('Close') ||
                              activity?.metadata?.position_action?.includes(
                                'Close',
                              )) &&
                              (activity?.side === 'Buy' ||
                                activity?.metadata?.side === 'B')) ||
                            activity?.metadata?.direction?.includes('Short') ||
                            activity?.metadata?.dir?.includes('Short') ||
                            activity?.metadata?.position_action?.includes(
                              'Short',
                            )
                            ? 'Short'
                            : 'Long',
                        )}`}
                      {(activity.category === 'margin_increase' ||
                        activity.category === 'margin_decrease' ||
                        activity.category === 'leverage_adjustment') &&
                        activity.direction &&
                        `${activity.side} ${t(activity.direction)}`}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{t('Size')}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-50">
                      $
                      {formatNumber({
                        // amount: activity.size ?? activity.amount ?? 0,
                        amount:
                          activity.activity_type === 'perp_trade' ||
                          activity.activity_type === 'spot_trade'
                            ? (activity.usd_value ?? 0)
                            : (numeral(activity.usd_value ?? 0)
                                .multiply(
                                  activity.leverage?.replace('x', '') ??
                                    activity.side
                                      ?.split(' ')[0]
                                      ?.replace('x', '') ??
                                    1,
                                )
                                .value() ?? 0),
                        optionalMantissa: true,
                      })}{' '}
                      {/* {(activity.category === 'margin_increase' ||
                        activity.category === 'margin_decrease' ||
                        activity.category === 'leverage_adjustment') &&
                        activity.direction &&
                        `${activity.side} ${t(activity.direction)}`} */}
                      {/* {activity.token} */}
                    </span>
                  </div>
                </div>

                {/* <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Received</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-green-400">
                      +
                      {(activity.side === 'Sell'
                        ? (numeral(activity.price)
                            .multiply(activity.amount)
                            .value() ?? 0)
                        : (activity.amount ?? 0)
                      )?.toLocaleString(undefined, {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 8,
                      })}{' '}
                      {activity.buy_token}
                    </span>
                  </div>
                </div> */}
                {activity.limit_price && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      {t('Limit Price')}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-50">
                        $
                        {formatNumber({
                          amount: activity.limit_price,
                          optionalMantissa: true,
                        })}{' '}
                      </span>
                    </div>
                  </div>
                )}
              </>
              //   </CardContent>
              // </Card>
            )}
            {activity.activity_type === 'spot_trade' &&
              activity.limit_price && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {t('Limit Price')}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-50">
                      $
                      {formatNumber({
                        amount: activity.limit_price,
                        optionalMantissa: true,
                      })}{' '}
                    </span>
                  </div>
                </div>
              )}
            {activity.metadata?.bridge_id && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{t('Bridge ID')}</span>
                <span className="flex items-center gap-2 text-sm text-slate-50">
                  <CopyIcon
                    value={activity.metadata.bridge_id}
                    iconClassName="text-brand-primary"
                  />
                  {activity.metadata.bridge_id.slice(0, 4)}...
                  {activity.metadata.bridge_id.slice(-4)}
                </span>
              </div>
            )}
            {activity.metadata?.bridge_pay_status && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  {t('Bridge Status')}
                </span>
                <span className="flex items-center gap-2 text-sm text-slate-50">
                  {activity.metadata.bridge_pay_status}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transaction Details */}
        {/* {activity.activity_type === 'swap' && (
          <Card className="bg-white-200 border-white-200 mt-[13px] rounded-xl px-3 py-[15px]">
            <CardContent className="space-y-3 p-0">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{t('Provider')}</span>
                <span className="text-sm text-slate-50">
                  {formatAddress(activity.metadata?.amm)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{t('Paid')}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-50">
                    -
                    {formatNumber({
                      amount: activity.token_ui_amount ?? 0,
                      optionalMantissa: true,
                    })}{' '}
                    {activity.token_symbol ?? activity.token_mint}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{t('Received')}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-green-400">
                    +
                    {formatNumber({
                      amount: activity.base_ui_amount ?? 0,
                      optionalMantissa: true,
                    })}{' '}
                    {activity.base_symbol ?? activity.base_mint}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )} */}

        {/* View Transaction Button */}
        {(isValidEvmTxHash(activity.tx_signature) ||
          isValidSolanaTxSig(activity.tx_signature)) &&
          !['borrow', 'repay'].includes(activity.activity_type) && (
            <div className="mt-[13px] flex justify-center">
              <Link
                href={`${activity.chain === 0 ? 'https://solscan.io/tx/' : 'https://app.hyperliquid.xyz/explorer/tx/'}${activity.tx_signature}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="secondary"
                  className="flex cursor-pointer items-center gap-1.5 rounded-[100px] border px-4! py-2 text-sm text-white"
                >
                  {t('View Transaction')}
                  <ExternalLinkIcon className="size-3" />
                </Button>
              </Link>
            </div>
          )}
      </div>
    </div>
  );
};

export default ActivityDetails;
