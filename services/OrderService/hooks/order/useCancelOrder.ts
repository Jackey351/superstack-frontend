import { useCallback } from 'react';
import { TokenChain } from '../../types';
import { useActiveWallet } from '@/context/wallet';
import { hyperliquidService } from '@/services/hyperliquid';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { jupiterService } from '@/services/jupiter';
import { VersionedTransaction } from '@solana/web3.js';
import { fetchSpotTradeStatus } from '@/api/submitTrade';
import { createSpotTrade } from '@/api/submitTrade';
import { useIsExported } from '@/context/exported';
import { useTranslations } from 'next-intl';
import { processHyperliquidError } from '@/lib/processHyperliquidError';

export type ICancelOrderParams = Array<
  | {
      tokenId: string;
      orderId: number;
      orderMethod: TokenChain.HyperPerps;
    }
  | {
      universeName: string;
      orderId: number;
      orderMethod: TokenChain.HyperCore;
    }
  | {
      orderId: string;
      orderMethod: TokenChain.Solana;
    }
  | {
      tokenId: string;
      orderId: string;
      orderMethod: TokenChain.LighterPerps;
    }
>;

export function useCancelOrder() {
  const t = useTranslations();
  const [isExported] = useIsExported();
  const { wallet } = useActiveWallet();
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();

  const cancelOrder = useCallback(
    async (params: ICancelOrderParams) => {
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
        orderId: number;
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
              orderId: p.orderId,
            });
            break;
          }
          case TokenChain.HyperCore: {
            const universe = hyperCoreMarketData.universe.find(
              (i) => i.name === p.universeName,
            );
            hyperliquidOrderParams.push({
              coinIndex: (universe?.index ?? -1) + 10000,
              orderId: p.orderId,
            });
            break;
          }
          case TokenChain.Solana: {
            jupiterOrderParams.push({
              orderId: p.orderId,
            });
            break;
          }
          default:
            break;
        }
      });

      if (hyperliquidOrderParams.length > 0) {
        const res = await hyperliquidService.orders.cancelOrder(
          hyperliquidOrderParams,
          {
            vaultAddress: !wallet.isHyperliquidMainEthereumAddress
              ? wallet.ethereumAddress
              : undefined,
            mainAddressForSigner: wallet.ethereumMainAddress!,
            isUnifiedMode: wallet.isMainUnifiedMode!,
          },
        );
        processHyperliquidError(res);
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
    [hyperCoreMarketData.universe, perpsMarketData, wallet, isExported, t],
  );

  return cancelOrder;
}
