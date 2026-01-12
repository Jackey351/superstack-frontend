import TokenCard from '../../components/TokenCard';
import Header from './Header';
import Statistics from './Statistics';
import BigNumber from 'bignumber.js';

import { useQueryAccountByIds } from '@/app/margin/hooks/useQueryAccountByIds';
import { useQueryAssetsByIds } from '@/app/margin/hooks/useQueryAssetsByIds';
import { getMarginStatus } from '@/app/margin/utils';
import DisplayNumber from '@/components/DisplayNumber';
import { MarginStatusIcon } from '@/components/Footer/CrossMarginStatus';
import { useCrossMargin } from '@/context/crossMargin';
import { useActiveWallet } from '@/context/wallet';
import PerpsIcon from '@/components/PerpsIcon';
import {
  HYPERLIQUID_EXTRA_DEX_MAP,
  HYPERLIQUID_SPOT_USDC_MINT,
  HYPERLIQUID_USDC_MINT,
  IS_PROD_ENV,
  SOLANA_MINT,
} from '@/constants';
import {
  assetDataAtom,
  spotAssetAtom,
} from '@/context/hyperliquid/useWebDataCtxs';
import { usePositions } from '@/hooks/use-positions';
import { cn, truthy } from '@/lib/utils';
import { WebData2Response } from '@nktkas/hyperliquid';
import { atom, useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import {
  cryptoTokenListAtom,
  hyperPerpsUsdcAtom,
  hyperSpotUsdcAtom,
  lighterPerpsUsdcAtom,
  totalAccountValueAtom,
} from '../../atoms';
import {
  AccountToken,
  AccountTokenChain,
} from '../../context/useAccountTokenList';
import Actions from './Actions';
import VaultList from './VaultList';
import LighterPoints from './LighterPoints';
import { getAccountInfo, useLighter } from '@/services/lighter';
import { TokenChain, TradeSide } from '@/services/OrderService/types';
import { AccountMode } from 'superstack-wallet-sdk';

type AssetPositionWithChange =
  WebData2Response['clearinghouseState']['assetPositions'][number] & {
    dayUpnlChange?: number;
    dayChange?: number;
    displaySymbol?: string;
    dex?: string;
  };

const usePerpsPositionsWithChange = () => {
  const { perpsPositionsData } = usePositions();
  const perpAssets = useAtomValue(assetDataAtom);

  return useMemo<AssetPositionWithChange[]>(() => {
    if (!perpAssets) return perpsPositionsData;
    return perpsPositionsData.map((position) => {
      const symbol = position.position.coin;
      let displaySymbol = symbol;
      let dex = 'hyperliquid';
      Object.values(HYPERLIQUID_EXTRA_DEX_MAP).forEach(({ name }) => {
        if (symbol.startsWith(name + ':')) {
          dex = name;
          displaySymbol = symbol.replace(name + ':', '');
        }
      });
      const perpAsset = perpAssets?.[symbol];
      const prevDayPx = perpAsset?.assetCtx.prevDayPx;
      if (!perpAsset || !prevDayPx) return { ...position, displaySymbol };
      const prevDayNotional = Number(position.position.szi) * Number(prevDayPx);
      const currentNotional =
        Number(position.position.szi) * Number(perpAsset.assetCtx.midPx ?? 0);

      const getUpnlAndMargin = (
        notional: number,
        entryPx: number,
        szi: number,
        leverage: number,
      ) => {
        return [notional - entryPx * szi, notional / leverage];
      };
      const [prevDayUpnl, prevDayMargin] = getUpnlAndMargin(
        prevDayNotional,
        Number(position.position.entryPx),
        Number(position.position.szi),
        Number(position.position.leverage.value),
      );

      const [currentUpnl, currentMargin] = getUpnlAndMargin(
        currentNotional,
        Number(position.position.entryPx),
        Number(position.position.szi),
        Number(position.position.leverage.value),
      );

      const dayChange =
        currentUpnl + currentMargin - (prevDayUpnl + prevDayMargin);

      const dayUpnlChange = currentUpnl - prevDayUpnl;

      return {
        ...position,
        displaySymbol,
        dayUpnlChange,
        dayChange,
        dex,
      };
    });
  }, [perpsPositionsData, perpAssets]);
};

type AccountTokenWithChange = AccountToken & {
  prevDayValue?: number;
  dayChange?: number;
};

const cryptoTokenListWithChangeAtom = atom((get) => {
  const spotAsset = get(spotAssetAtom);
  const cryptoTokenList = get(cryptoTokenListAtom);
  return cryptoTokenList.map((token) => {
    if (!spotAsset || !token.universeName) return token;
    const detail = spotAsset[token.universeName];
    if (!detail || !detail.prevDayPx) return token;
    const prevDayValue =
      Number(token.displayAmount ?? 0) * Number(detail.prevDayPx ?? 0);

    return {
      ...token,
      prevDayValue,
      dayChange:
        Number(token.displayAmount ?? 0) * Number(detail.midPx ?? 0) -
        prevDayValue,
    };
  }) as AccountTokenWithChange[];
});

const Home = () => {
  const t = useTranslations();

  const router = useRouter();

  const handleTokenClick = (token: AccountToken) => {
    if (token.isSOL || token.isHyperPerpsUSDC || token.isHyperSpotUSDC) {
      return;
    }
    if (token.chain === AccountTokenChain.HYPERCORE && token.pairName) {
      router.push(`/hypercore/${token.pairName}`);
      window.dispatchEvent(new Event('wallet-close'));
    } else {
      router.push(`/spot/${token.address}`);
      window.dispatchEvent(new Event('wallet-close'));
    }
  };

  // const handleCreditPositionClick = () => {
  //   router.push(`/credit`);
  //   window.dispatchEvent(new Event('wallet-close'));
  // };

  const perpsPositions = usePerpsPositionsWithChange();
  const cryptoTokenList = useAtomValue(cryptoTokenListWithChangeAtom);
  const totalAccountValue = useAtomValue(totalAccountValueAtom);
  const hyperSpotUsdcToken = useAtomValue(hyperSpotUsdcAtom);
  const hyperPerpsUsdcToken = useAtomValue(hyperPerpsUsdcAtom);
  const lighterPerpsUsdcToken = useAtomValue(lighterPerpsUsdcAtom);

  const { wallet } = useActiveWallet();
  const { accountMode } = useCrossMargin();
  const { data: assetsData } = useQueryAssetsByIds({
    accountId: wallet?.ethereumAddress,
  });
  const { data: accountData } = useQueryAccountByIds({
    accountIds: wallet?.ethereumAddress ? [wallet.ethereumAddress] : [],
    enabled: !!wallet?.ethereumAddress && accountMode === AccountMode.Unified,
  });
  const marginStatus = getMarginStatus(
    accountData?.accounts?.[0]?.margin_level,
  );

  const availableToWithdrawMap = useMemo(() => {
    const collaterals = assetsData?.assets?.[0]?.collaterals ?? [];
    const map: Record<string, number> = {};
    for (const c of collaterals) {
      map[c.symbol] = c.available_to_withdraw;
    }
    return map;
  }, [assetsData]);

  // const creditTokenList = useCollateralTokenList();
  const lighterState = useLighter();

  const accountInfo = getAccountInfo();

  const lighterPositions = useMemo(() => {
    return accountInfo?.positions.map((position) => ({
      ...position,
      ...lighterState.perpsOrderBookMetas[position.market_id],
      positionSide: position?.sign === 1 ? TradeSide.Long : TradeSide.Short,
      leverage: BigNumber(100 / Number(position?.initial_margin_fraction))
        .dp(0)
        .toNumber(),
      chain: TokenChain.LighterPerps,
    }));
  }, [accountInfo?.positions, lighterState.perpsOrderBookMetas]);

  const totalDayUpnl = useMemo(() => {
    const totalPerpsUpnl = perpsPositions.reduce((acc, position) => {
      return acc + Number(position.dayUpnlChange ?? 0);
    }, 0);
    const totalSpotUpnl = cryptoTokenList.reduce((acc, token) => {
      return acc + Number(token.dayChange ?? 0);
    }, 0);
    return (totalPerpsUpnl ?? 0) + (totalSpotUpnl ?? 0);
  }, [cryptoTokenList, perpsPositions]);

  const handlePerpsClick = (coin: string) => {
    router.push(`/perps/${coin}`);
    window.dispatchEvent(new Event('wallet-close'));
  };

  return (
    <div
      className="flex h-full flex-1 flex-col gap-0 overflow-hidden"
      id="wallet-home"
    >
      <div
        className={cn('flex flex-1 flex-col gap-0 overflow-hidden pt-5')}
        style={{
          backgroundSize: '100% 150px',
          backgroundPosition: 'top',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <Header />
        <Statistics
          totalDayUpnl={totalDayUpnl}
          totalAccountValue={totalAccountValue}
        />
        <Actions />

        <div className="overflow-y-auto">
          <div className="mb-2 w-full">
            <p className="mb-1 px-4 text-sm text-slate-500">{t('Perps')}</p>
            {hyperPerpsUsdcToken && (
              <TokenCard
                amountTooltip={t('Tradable_amount_tooltip', {
                  amount: hyperPerpsUsdcToken.withdrawable ?? '',
                })}
                key={hyperPerpsUsdcToken.address}
                token={hyperPerpsUsdcToken}
              />
            )}
            {lighterPerpsUsdcToken && (
              <TokenCard
                amountTooltip={t('Tradable_amount_tooltip', {
                  amount: lighterPerpsUsdcToken.withdrawable ?? '',
                })}
                key={lighterPerpsUsdcToken.address}
                token={lighterPerpsUsdcToken}
              />
            )}

            <div>
              {perpsPositions.map((item, key) => (
                <div
                  key={key}
                  className="hover:bg-white-200 flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-[10px]"
                  onClick={() => handlePerpsClick(item.position.coin)}
                >
                  <div className="flex items-center gap-2">
                    <PerpsIcon
                      coin={item.position.coin}
                      className="size-8 rounded-full bg-gray-600"
                    />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span>{item.displaySymbol}</span>
                        {item.dex !== 'hyperliquid' && (
                          <div className="flex h-4 items-center justify-center rounded-md border border-[#0092FF]/8 bg-[#0092FF]/12 px-1 text-[10px] text-[#0092FF] uppercase">
                            {item.dex}
                          </div>
                        )}
                        <span
                          className={cn(
                            Number(item.position.szi) > 0
                              ? 'text-green-400'
                              : 'text-red-400',
                            'mb-0.5 text-sm',
                          )}
                        >
                          {item.position.leverage.value}x
                        </span>
                      </div>
                      <div className="text-sm text-slate-400">
                        {Math.abs(Number(item.position.szi))}{' '}
                        {item.displaySymbol}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <DisplayNumber
                      amount={
                        Number(item.position.marginUsed) +
                        Number(item.position.unrealizedPnl)
                      }
                      prefix="$"
                      className="text-right text-slate-50"
                    />
                    <DisplayNumber
                      amount={item.dayUpnlChange ?? 0}
                      prefix="$"
                      className={cn('text-right text-sm text-slate-50', {
                        'text-green-400': Number(item.dayUpnlChange) > 0,
                        'text-slate-500': Number(item.dayUpnlChange) === 0,
                        'text-red-400': Number(item.dayUpnlChange) < 0,
                      })}
                      showSign
                    />
                  </div>
                </div>
              ))}
            </div>
            <div>
              {lighterPositions?.map((item, key) => (
                <div
                  key={key}
                  className="hover:bg-white-200 flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-[10px]"
                  onClick={() => handlePerpsClick(item.symbol)}
                >
                  <div className="flex items-center gap-2">
                    <PerpsIcon
                      coin={item.symbol}
                      chain={item.chain}
                      className="size-8 rounded-full bg-gray-600"
                    />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span>{item.symbol}</span>
                        <span
                          className={cn(
                            item.positionSide === 'Long'
                              ? 'text-green-400'
                              : 'text-red-400',
                            'mb-0.5 text-sm',
                          )}
                        >
                          {item.leverage}x
                        </span>
                      </div>
                      <div className="text-sm text-slate-400">
                        {Math.abs(Number(item.position))} {item.symbol}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <DisplayNumber
                      amount={
                        Number(item.position_value) +
                        Number(item.unrealized_pnl)
                      }
                      prefix="$"
                      className="text-right text-slate-50"
                    />
                    <DisplayNumber
                      amount={item.unrealized_pnl ?? 0}
                      prefix="$"
                      className={cn('text-right text-sm text-slate-50', {
                        'text-green-400': Number(item.unrealized_pnl) > 0,
                        'text-slate-500': Number(item.unrealized_pnl) === 0,
                        'text-red-400': Number(item.unrealized_pnl) < 0,
                      })}
                      showSign
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          {(cryptoTokenList.length > 0 ||
            (hyperSpotUsdcToken &&
              Number(hyperSpotUsdcToken.displayAmount) >= 0)) && (
            <div className="mt-4 mb-2 w-full">
              <div className="mb-1 flex items-center gap-1.5 px-4 text-sm text-slate-500">
                <span>{t('spot_crypto')}</span>
                {accountMode === AccountMode.Unified && (
                  <MarginStatusIcon status={marginStatus} />
                )}
              </div>
              <div className="flex flex-col items-center gap-0">
                {(
                  [
                    hyperSpotUsdcToken,
                    ...cryptoTokenList,
                  ] as AccountTokenWithChange[]
                )
                  .filter(truthy)
                  .map((token) => {
                    const availableToWithdraw =
                      availableToWithdrawMap[token.symbol];
                    return (
                      <TokenCard
                        key={token.address}
                        token={token}
                        className={
                          token.address === SOLANA_MINT ||
                          token.address === HYPERLIQUID_USDC_MINT ||
                          token.address === HYPERLIQUID_SPOT_USDC_MINT
                            ? 'cursor-default'
                            : 'cursor-pointer'
                        }
                        dayChange={token?.dayChange}
                        onClick={() => handleTokenClick(token)}
                        amountTooltip={
                          availableToWithdraw !== undefined
                            ? t('available_to_withdraw_tooltip', {
                                amount: new Intl.NumberFormat('en-US').format(
                                  availableToWithdraw,
                                ),
                                symbol: token.displaySymbol || token.symbol,
                              })
                            : undefined
                        }
                      />
                    );
                  })}
              </div>
            </div>
          )}
          {/* {creditTokenList.length > 0 && (
            <div className="mt-4 mb-2 w-full">
              <div className="mb-1 flex items-center gap-1.5 px-4 text-sm text-slate-500">
                <span>{t('Credit')}</span>
                <CreditStatus />
              </div>
              <div className="flex flex-col items-center gap-0">
                {creditTokenList.map((item) => (
                  <TokenCard
                    key={item.id}
                    token={item}
                    dayChange={item?.dayChange}
                    onClick={() => handleCreditPositionClick()}
                  />
                ))}
              </div>
            </div>
          )} */}
          <VaultList />
          {!IS_PROD_ENV && <LighterPoints />}
        </div>
      </div>
    </div>
  );
};

export default Home;
