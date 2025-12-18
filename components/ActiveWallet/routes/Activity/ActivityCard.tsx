import { ActivityItem } from '@/api/activity';
import ArrowIcon from '@/public/wallet/arrow.svg';
import React, { FC, useCallback } from 'react';
import TokenAvatar from './TokenAvatar';
import { activityTypeMap, categoryMap } from './ActivityDetails';
import { cn, formatAddress, formatTokenAddressOrSymbol } from '@/lib/utils';
import { useNavigate } from 'react-router';
import { formatNumber } from '@/components/DisplayNumber';
import { useTranslations } from 'next-intl';
import numeral from 'numeral';
import AddressDropDownMenu from '@/components/AddressDropDownMenu';
import { isAddress as isEVMAddress } from 'viem';
import { useVault } from '@/hooks/use-vault';

const ActivityBaseCard: FC<{
  activity: ActivityItem;
}> = ({ activity }) => {
  const navigate = useNavigate();
  const t = useTranslations();
  const {
    vault: { vaultList },
    stake: { validatorsList },
  } = useVault();

  const handleClick = useCallback(() => {
    navigate(`/activity-details`, {
      state: {
        activity,
      },
    });
  }, [navigate, activity]);

  return (
    <div
      className="flex w-full cursor-pointer items-center justify-between gap-2"
      onClick={handleClick}
    >
      <div className="flex items-center gap-3">
        <TokenAvatar
          activity={activity}
          mainSize="size-9"
          upIconSize="size-4"
          downIconSize="size-5"
          spacing="2"
        />
        <div className="flex flex-col gap-1">
          <div className="text-sm font-medium">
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
          <div className="text-sm text-slate-500">
            {['borrow', 'repay', 'add_margin', 'liquidation'].includes(
              activity.activity_type,
            ) ? (
              'Superstack Credit'
            ) : activity.activity_type === 'receive' ||
              activity.category === 'deposit' ? (
              formatAddress(activity.metadata?.from_address) ? (
                <>
                  {t('from')}{' '}
                  <AddressDropDownMenu
                    address={activity.metadata?.from_address ?? ''}
                    dropdownMenuContentClassName="pl-2"
                  />
                </>
              ) : null
            ) : activity.category === 'swap' ? (
              <>
                {formatTokenAddressOrSymbol(activity.sell_token)} {t('to')}{' '}
                {formatTokenAddressOrSymbol(activity.buy_token)}
              </>
            ) : formatAddress(activity.metadata?.to_address) ? (
              <>
                {t('to')}{' '}
                <AddressDropDownMenu
                  address={activity.metadata?.to_address ?? ''}
                  dropdownMenuContentClassName="pl-2"
                />
              </>
            ) : null}
            {activity.activity_type === 'perp_trade' &&
              `${formatTokenAddressOrSymbol(activity.token)} ${activity.leverage ? activity.leverage : ''} ${t(
                ((activity.category === 'open_position' ||
                  activity?.metadata?.direction?.includes('Open') ||
                  activity?.metadata?.dir?.includes('Open') ||
                  activity?.metadata?.position_action?.includes('Open')) &&
                  (activity?.side === 'Sell' ||
                    activity?.metadata?.side === 'A')) ||
                  ((activity.category === 'close_position' ||
                    activity?.metadata?.direction?.includes('Close') ||
                    activity?.metadata?.dir?.includes('Close') ||
                    activity?.metadata?.position_action?.includes('Close')) &&
                    (activity?.side === 'Buy' ||
                      activity?.metadata?.side === 'B')) ||
                  activity?.metadata?.direction?.includes('Short') ||
                  activity?.metadata?.dir?.includes('Short') ||
                  activity?.metadata?.position_action?.includes('Short')
                  ? 'Short'
                  : 'Long',
              )}`}

            {activity.activity_type === 'spot_trade' &&
              `${formatTokenAddressOrSymbol(activity.token)}`}

            {(activity.category === 'margin_increase' ||
              activity.category === 'margin_decrease' ||
              activity.category === 'leverage_adjustment') &&
              activity.direction &&
              `${formatTokenAddressOrSymbol(activity.token)} ${activity.side} ${t(activity.direction)}`}

            {activity.category === 'margin_mode_change' &&
              activity.margin_mode &&
              t(
                `${activity.margin_mode.replace(/^./, (char) => char.toUpperCase())} Margin`,
              )}

            {activity.activity_type === 'vault_withdraw' &&
              (() => {
                if (activity.metadata?.vault_type === 'Hyperbeat') {
                  return `${t('from')} ${activity.metadata?.vault_name}`;
                }
                const vault = vaultList.data.find(
                  (vault) =>
                    vault.summary.vaultAddress === activity.metadata?.vault,
                )?.summary.name;
                if (!vault) return null;
                return `${t('from')} ${vault}`;
              })()}
            {activity.activity_type === 'unstake' &&
              (() => {
                const validator = validatorsList.data.find(
                  (validator) =>
                    validator.validator === activity.metadata?.validator,
                )?.name;
                if (!validator) return null;
                return `${t('from')} ${validator}`;
              })()}
            {activity.activity_type === 'vault_deposit' &&
              (() => {
                if (activity.metadata?.vault_type === 'Hyperbeat') {
                  return `${t('to')} ${activity.metadata?.vault_name}`;
                }
                const vault = vaultList.data.find(
                  (vault) =>
                    vault.summary.vaultAddress === activity.metadata?.vault,
                )?.summary.name;
                if (!vault) return null;
                return `${t('to')} ${vault}`;
              })()}
            {activity.activity_type === 'stake' &&
              (() => {
                const validator = validatorsList.data.find(
                  (validator) =>
                    validator.validator === activity.metadata?.validator,
                )?.name;
                if (!validator) return null;
                return `${t('to')} ${validator}`;
              })()}
            {activity.activity_type === 'vault_create' &&
              (() => {
                const vault = vaultList.data.find(
                  (vault) =>
                    vault.summary.vaultAddress === activity.metadata?.vault,
                )?.summary.name;
                return vault;
              })()}
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        {
          // ['borrow', 'repay'].includes(activity.activity_type) ? (
          //   <div className="flex flex-col items-end">
          //     <div className={cn('text-base text-green-400')}>
          //       +
          //       {formatNumber({
          //         amount:
          //           numeral(
          //             activity.activity_type === 'borrow'
          //               ? (activity.metadata?.borrowed_amount ?? 0)
          //               : (activity.metadata?.collateral_assets?.[
          //                   CollateralAsset.HypercoreSpotBTC
          //                 ] ?? 0),
          //           ).value() ?? 0,
          //         optionalMantissa: true,
          //       })}{' '}
          //       {activity.activity_type === 'borrow'
          //         ? CREDIT_ASSET_MAP.borrow[
          //             activity.metadata?.borrowed_asset ?? ''
          //           ]
          //         : CREDIT_ASSET_MAP.collateral[CollateralAsset.HypercoreSpotBTC]}
          //     </div>
          //     <div className={cn('text-sm text-slate-400')}>
          //       -
          //       {formatNumber({
          //         amount:
          //           numeral(
          //             activity.activity_type === 'borrow'
          //               ? (activity.metadata?.new_collateral_assets?.[
          //                   CollateralAsset.HypercoreSpotBTC
          //                 ] ?? 0)
          //               : (activity.metadata?.borrowed_amount ?? 0),
          //           ).value() ?? 0,
          //         optionalMantissa: true,
          //       })}
          //       {(() => {
          //         return ` ${activity.base_symbol ?? activity.base_mint ?? ''}`;
          //       })()}
          //     </div>
          //   </div>
          // ) : ['add_margin'].includes(activity.activity_type) ? (
          //   <div className="flex flex-col items-end">
          //     <div className={cn('text-base text-slate-400')}>
          //       -
          //       {formatNumber({
          //         amount:
          //           activity.metadata?.added_collateral_assets?.[
          //             CollateralAsset.HypercoreSpotBTC
          //           ] ?? 0,
          //         thousandSeparated: true,
          //       })}{' '}
          //       {CREDIT_ASSET_MAP.collateral[CollateralAsset.HypercoreSpotBTC]}
          //     </div>
          //   </div>
          // ) : ['liquidation'].includes(activity.activity_type) ? (
          //   <div className="flex flex-col items-end">
          //     <div className={cn('text-base text-red-400')}>
          //       -
          //       {formatNumber({
          //         amount:
          //           activity.metadata?.collateral_assets?.[
          //             CollateralAsset.HypercoreSpotBTC
          //           ] ?? 0,
          //         thousandSeparated: true,
          //       })}{' '}
          //       {CREDIT_ASSET_MAP.collateral[CollateralAsset.HypercoreSpotBTC]}
          //     </div>
          //   </div>
          // ) :
          activity.activity_type === 'sub_account_transfer' &&
          activity.token_ui_amount ? (
            <div className="text-base">
              {formatNumber({
                amount:
                  Number(activity.token_ui_amount ?? 0) -
                  Number(activity.fee ?? 0),
                trimMantissa: true,
                decimalsCount: activity.token_decimals ?? 6,
              })}{' '}
              {activity.token_symbol}
              {activity.token_symbol === 'USDC'
                ? activity.metadata?.transfer_type === 'sub_account_transfer'
                  ? '(Perps)'
                  : '(Crypto)'
                : ''}
            </div>
          ) : [
              'vault_deposit',
              'vault_withdraw',
              'vault_create',
              'stake',
              'unstake',
            ].includes(activity.activity_type) ? (
            <div
              className={cn(
                'text-base',
                {
                  'text-slate-400': ['vault_deposit', 'stake'].includes(
                    activity.activity_type,
                  ),
                  'text-green-400': ['vault_withdraw', 'unstake'].includes(
                    activity.activity_type,
                  ),
                },
                {
                  'text-green-400':
                    activity.activity_type === 'vault_create' &&
                    (activity.token_ui_amount ?? 0) > 0,
                  'text-slate-400':
                    activity.activity_type === 'vault_create' &&
                    (activity.token_ui_amount ?? 0) <= 0,
                },
              )}
            >
              {['vault_deposit', 'stake'].includes(activity.activity_type) &&
                '-'}
              {['vault_withdraw', 'unstake'].includes(activity.activity_type) &&
                '+'}
              {activity.activity_type === 'vault_create' &&
                (activity.token_ui_amount ?? 0) > 0 &&
                '+'}
              {activity.activity_type === 'vault_create' &&
                (activity.token_ui_amount ?? 0) < 0 &&
                '-'}
              {formatNumber({
                amount:
                  numeral(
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
                  ).value() ?? 0,
                optionalMantissa: true,
              })}{' '}
              {formatTokenAddressOrSymbol(
                (() => {
                  if (
                    activity.activity_type === 'vault_withdraw' &&
                    activity.metadata?.event_type ===
                      'vault_withdrawal_processed'
                  ) {
                    return activity.base_symbol ?? activity.base_mint ?? '';
                  }
                  return activity.token_symbol ?? activity.token_mint ?? '';
                })(),
              )}
            </div>
          ) : (activity.activity_type === 'receive' ||
              activity.category === 'deposit') &&
            (activity.token_ui_amount || activity.usd_value) ? (
            <div className="text-base text-green-400">
              +
              {formatNumber({
                amount:
                  numeral((activity.token_ui_amount || activity.usd_value) ?? 0)
                    .subtract(activity.fee ?? 0)
                    .value() ?? 0,
                optionalMantissa: true,
              })}{' '}
              {formatTokenAddressOrSymbol(
                activity.token_symbol ?? activity.token_mint ?? '',
              )}
            </div>
          ) : (activity.activity_type === 'send' ||
              activity.category === 'withdraw') &&
            activity.token_ui_amount ? (
            <div className="text-base text-slate-400">
              -
              {formatNumber({
                amount:
                  numeral(activity.token_ui_amount)
                    .add(activity.fee ?? 0)
                    .value() ?? 0,
                optionalMantissa: true,
              })}{' '}
              {formatTokenAddressOrSymbol(
                activity.token_symbol ?? activity.token_mint ?? '',
              )}
            </div>
          ) : activity.activity_type === 'swap' ? (
            <>
              <div
                className={`flex items-center justify-end text-right text-base text-green-400`}
              >
                +
                {formatNumber({
                  amount:
                    numeral(activity.buy_amount ?? 0)
                      .subtract(
                        activity.fee_token === activity.buy_token &&
                          activity.fee
                          ? activity.fee
                          : 0,
                      )
                      .value() ?? 0,
                  optionalMantissa: true,
                })}{' '}
                {formatTokenAddressOrSymbol(activity.buy_token)}
                {!activity.from_address &&
                  !activity.to_address &&
                  activity.buy_token === 'USDC' &&
                  activity.metadata?.account_type && (
                    <span className="pl-1">{`(${activity.metadata?.account_type === 'perp' ? t('Perps') : t('Spot')})`}</span>
                  )}
                {activity.from_address &&
                  activity.to_address &&
                  activity.buy_token === 'USDC' &&
                  isEVMAddress(activity.to_address) &&
                  (!activity.metadata?.account_type ||
                  activity.metadata?.account_type === 'perp' ? (
                    <span className="pl-1">({t('Perps')})</span>
                  ) : activity.metadata?.account_type === 'spot' ? (
                    <span className="pl-1">({t('Spot')})</span>
                  ) : null)}
              </div>
              <div
                className={`text-right text-sm ${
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
                    <span className="pl-1">{`(${activity.metadata?.account_type === 'perp' ? t('Spot') : t('Perps')})`}</span>
                  )}
                {activity.from_address &&
                  activity.to_address &&
                  isEVMAddress(activity.from_address) &&
                  (!activity.metadata?.account_type ||
                  activity.metadata?.account_type === 'perp' ? (
                    <span className="pl-1">({t('Perps')})</span>
                  ) : activity.metadata?.account_type === 'spot' ? (
                    <span className="pl-1">({t('Spot')})</span>
                  ) : null)}
              </div>
            </>
          ) : activity.metadata?.from_address ||
            activity.metadata?.to_address ? (
            <div className="flex items-center justify-center gap-2 text-white">
              <div className="text-md">
                {formatTokenAddressOrSymbol(
                  activity.token_symbol ?? activity.token_mint,
                )}
              </div>
              <ArrowIcon className="size-3" />
              <div className="text-md">
                {activity.base_symbol ?? activity.base_mint}
              </div>
            </div>
          ) : activity.activity_type === 'spot_trade' &&
            activity.order_type !== 'limit' ? (
            <>
              {(((activity?.metadata?.trade_type === 'MarketSell' ||
                activity.category === 'sell' ||
                activity.category === 'buy') &&
                activity.buy_amount) ||
                activity.token_ui_amount) && (
                <div
                  className={`text-right text-base ${
                    activity.category === 'market_sell' ||
                    activity.category === 'sell' ||
                    activity.metadata?.trade_type === 'MarketSell'
                      ? 'text-slate-400'
                      : 'text-green-400'
                  }`}
                >
                  {activity.category === 'market_sell' ||
                  activity.category === 'sell' ||
                  activity.metadata?.trade_type === 'MarketSell' ||
                  activity.metadata?.event_type === 'create_order'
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
                          activity.metadata?.trade_type === 'MarketSell' ||
                            activity.metadata?.trade_type === 'MarketBuy' ||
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
                  className={`text-right text-sm ${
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
                        // .add(
                        //   activity.metadata?.trade_type ? 0 : (activity.fee ?? 0),
                        // )
                        .value() ?? 0,
                    optionalMantissa: true,
                  })}{' '}
                  {activity?.metadata?.trade_type === 'MarketSell' ||
                  activity?.metadata?.trade_type === 'MarketBuy'
                    ? formatTokenAddressOrSymbol(activity.sell_token)
                    : 'USDC'}
                </div>
              )}
            </>
          ) : activity.activity_type === 'spot_trade' &&
            activity.order_type === 'limit' ? (
            <>
              {activity.metadata?.event_type === 'create_order' && (
                <div className={`text-right text-base ${'text-slate-400'}`}>
                  -
                  {formatNumber({
                    amount:
                      numeral(activity?.sell_amount)
                        .add(activity.fee ?? 0)
                        .value() ?? 0,
                    optionalMantissa: true,
                  })}{' '}
                  {formatTokenAddressOrSymbol(activity.sell_token)}
                </div>
              )}
              {activity.metadata?.event_type === 'trade' && (
                <div className={`text-right text-base ${'text-green-400'}`}>
                  +
                  {formatNumber({
                    amount:
                      numeral(activity?.buy_amount)
                        .add(activity.fee ?? 0)
                        .value() ?? 0,
                    optionalMantissa: true,
                  })}{' '}
                  {formatTokenAddressOrSymbol(activity.buy_token)}
                </div>
              )}
              {activity.metadata?.event_type === 'cancel_order' && (
                <div className={`text-right text-base ${'text-green-400'}`}>
                  +
                  {formatNumber({
                    amount:
                      numeral(activity?.sell_amount)
                        .add(activity.fee ?? 0)
                        .value() ?? 0,
                    optionalMantissa: true,
                  })}{' '}
                  {formatTokenAddressOrSymbol(activity.sell_token)}
                </div>
              )}
            </>
          ) : activity.activity_type === 'perp_trade' ||
            activity.activity_type === 'margin_change' ? (
            <>
              {(activity?.category === 'close_position' ||
                activity?.category === 'market_sell' ||
                activity?.metadata?.trade_type === 'MarketSell' ||
                (activity?.category !== 'open_position' &&
                  activity?.category !== 'market_buy' &&
                  activity?.metadata?.trade_type !== 'MarketBuy' &&
                  (activity?.metadata?.direction?.includes('Close') ||
                    activity?.metadata?.dir?.includes('Close') ||
                    activity?.metadata?.position_action?.includes(
                      'Close',
                    )))) && (
                <div className="text-right text-base text-green-400">
                  +
                  {formatNumber({
                    amount:
                      activity?.metadata?.trade_type === 'MarketSell'
                        ? (activity.sell_amount ?? 0)
                        : (numeral(activity.usd_value ?? 0)
                            .divide(activity.leverage?.replace('x', '') ?? 1)
                            .add(activity?.metadata?.closedPnl ?? 0)
                            .subtract(activity.fee ?? 0)
                            .value() ?? 0),
                    optionalMantissa: true,
                  })}{' '}
                  {activity?.metadata?.trade_type === 'MarketSell'
                    ? activity.sell_token
                    : ((activity.side === 'Sell' ||
                      activity?.metadata?.direction === 'Close Long' ||
                      activity?.metadata?.dir === 'Close Long' ||
                      activity?.metadata?.direction === 'Open Short' ||
                      activity?.metadata?.dir === 'Open Short' ||
                      activity?.metadata?.position_action === 'Close Long' ||
                      activity?.metadata?.position_action === 'Open Short'
                        ? formatTokenAddressOrSymbol(activity.buy_token)
                        : formatTokenAddressOrSymbol(activity.sell_token)) ??
                      'USDC')}
                </div>
              )}
              {(activity?.category === 'open_position' ||
                activity?.category === 'market_buy' ||
                activity?.metadata?.trade_type === 'MarketBuy' ||
                (activity?.category !== 'close_position' &&
                  activity?.category !== 'market_sell' &&
                  activity?.metadata?.trade_type !== 'MarketSell' &&
                  (activity?.metadata?.direction?.includes('Open') ||
                    activity?.metadata?.dir?.includes('Open') ||
                    activity?.metadata?.position_action?.includes(
                      'Open',
                    )))) && (
                <div className="text-right text-slate-400">
                  -
                  {formatNumber({
                    amount:
                      activity?.metadata?.trade_type === 'MarketBuy'
                        ? (activity.sell_amount ?? 0)
                        : (numeral(activity.usd_value ?? 0)
                            .divide(activity.leverage?.replace('x', '') ?? 1)
                            .add(activity.fee ?? 0)
                            .value() ?? 0),
                    optionalMantissa: true,
                  })}{' '}
                  {activity?.metadata?.trade_type === 'MarketBuy'
                    ? activity.sell_token
                    : ((activity.side === 'Sell' ||
                      activity?.metadata?.direction === 'Close Long' ||
                      activity?.metadata?.dir === 'Close Long' ||
                      activity?.metadata?.direction === 'Open Short' ||
                      activity?.metadata?.dir === 'Open Short' ||
                      activity?.metadata?.position_action === 'Close Long' ||
                      activity?.metadata?.position_action === 'Open Short'
                        ? formatTokenAddressOrSymbol(activity.buy_token)
                        : formatTokenAddressOrSymbol(activity.sell_token)) ??
                      'USDC')}
                </div>
              )}
              {activity?.activity_type === 'margin_change' &&
                activity.change !== undefined && (
                  <div
                    className={`text-righ text-base ${activity.isPositive ? 'text-green-400' : 'text-slate-400'}`}
                  >
                    {activity.isPositive ? '+' : '-'}
                    {formatNumber({
                      amount: Math.abs(activity.change ?? 0),
                      optionalMantissa: true,
                    })}{' '}
                    {activity.base_mint}
                  </div>
                )}
            </>
          ) : activity.category === 'transfer' ? (
            <>
              {formatNumber({
                amount: activity.token_ui_amount ?? 0,
                optionalMantissa: true,
              })}{' '}
              {formatTokenAddressOrSymbol(
                activity.token_symbol ?? activity.token_mint,
              )}
            </>
          ) : null
        }
      </div>
    </div>
  );
};

export default ActivityBaseCard;
