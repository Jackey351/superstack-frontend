import { useCallback } from 'react';
import { TokenChain } from '../../types';
import { hyperliquidService } from '@/services/hyperliquid';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { jupiterService } from '@/services/jupiter';
import { VersionedTransaction } from '@solana/web3.js';
import { fetchSpotTradeStatus } from '@/api/submitTrade';
import { createSpotTrade } from '@/api/submitTrade';
import { useIsExported } from '@/context/exported';
import { useTranslations } from 'next-intl';
import { useActiveWallet } from '@/context/wallet';

export type ICancelTwapOrderParams = Array<
  | {
      tokenId: string;
      twapId: number;
      orderMethod: TokenChain.HyperPerps;
    }
  | {
      universeName: string;
      twapId: number;
      orderMethod: TokenChain.HyperCore;
    }
>;

export function useCancelTwapOrder() {
  const t = useTranslations();
  const [isExported] = useIsExported();
  const { wallet } = useActiveWallet();
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();

  const cancelTwapOrder = useCallback(
    async (params: ICancelTwapOrderParams) => {
      if (isExported) {
        throw new Error(t('restricted_from_export'));
      }
      if (
        !wallet?.ethereumAddress ||
        !wallet?.solanaAddress ||
        !wallet?.walletAPI
      ) {
        throw new Error('Wallet not connected');
      }
      const hyperliquidOrderParams: Array<{
        coinIndex: number;
        twapId: number;
      }> = [];
      const jupiterOrderParams: Array<{
        orderId: string;
      }> = [];

      params.forEach((p) => {
        switch (p.orderMethod) {
          case TokenChain.HyperPerps: {
            hyperliquidOrderParams.push({
              coinIndex:
                perpsMarketData.find((i) => i.name === p.tokenId)?.coinIndex ??
                -1,
              twapId: p.twapId,
            });
            break;
          }
          case TokenChain.HyperCore: {
            const universe = hyperCoreMarketData.universe.find(
              (i) => i.name === p.universeName,
            );
            hyperliquidOrderParams.push({
              coinIndex: (universe?.index ?? -1) + 10000,
              twapId: p.twapId,
            });
            break;
          }
          default:
            break;
        }
      });

      if (hyperliquidOrderParams.length > 0) {
        await Promise.all(
          hyperliquidOrderParams.map(async (i) => {
            const res = await hyperliquidService.orders?.twapCancel(
              {
                a: i.coinIndex,
                t: i.twapId,
              },
              {
                vaultAddress: !wallet.isHyperliquidMainEthereumAddress
                  ? wallet.ethereumAddress
                  : undefined,
                mainAddressForSigner: wallet.ethereumMainAddress!,
                isUnifiedMode: wallet.isMainUnifiedMode!,
              },
            );
            let error: string | undefined;
            if (res?.status === 'err') {
              error = res?.response as string;
            } else {
              const status = res?.response?.data?.status;
              if (typeof status === 'object' && 'error' in status) {
                error = (status as { error: string }).error;
              }
            }
            if (error) {
              throw new Error(error);
            }
          }),
        );
      }

      if (jupiterOrderParams.length > 0) {
        const res = await jupiterService.cancelLimitOrders({
          maker: wallet.solanaAddress,
          orderIds: jupiterOrderParams.map((i) => i.orderId),
        });
        await Promise.all(
          res.transactions
            .map((tx) => ({ tx }))
            .map(async (i) => {
              const txBuf = Buffer.from(i.tx, 'base64');
              const tx = VersionedTransaction.deserialize(txBuf);
              const signedTransaction =
                await wallet.walletAPI?.signSolanaTransaction(
                  tx,
                  wallet.solanaAddress,
                );

              const createSpotTradeRes = await createSpotTrade({
                walletAddress: wallet.solanaAddress!,
                serializedTransaction: Buffer.from(
                  signedTransaction?.serialize() ?? '',
                ).toString('base64'),
              });
              const status = await fetchSpotTradeStatus({
                signature: createSpotTradeRes.signature,
              });
              console.log('status: ', status);

              if (status.status === 'Failed') {
                throw new Error('Transaction failed');
              } else if (status.status === 'Expired') {
                throw new Error('Transaction expired');
              }
            }),
        );
      }
      dispatchEvent(new Event('trade-success'));
    },
    [
      isExported,
      wallet?.ethereumAddress,
      wallet?.solanaAddress,
      wallet?.walletAPI,
      wallet?.isHyperliquidMainEthereumAddress,
      t,
      perpsMarketData,
      hyperCoreMarketData.universe,
      wallet?.isMainUnifiedMode,
      wallet?.ethereumMainAddress,
    ],
  );

  return cancelTwapOrder;
}
