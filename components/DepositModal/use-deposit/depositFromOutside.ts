// deposit from outside, listen to the balance change and then bridge to hyperCore

import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Connection, PublicKey } from '@solana/web3.js';
import { createSolanaRpcSubscriptions, address } from '@solana/kit';
import { SOLANA_MINT, SOL_DECIMALS, SOLANA_USDC_MINT } from '@/constants';
import BigNumber from 'bignumber.js';
import { getAssociatedTokenAddress } from '@solana/spl-token';
import { DepositFromOutside } from './types';
import {
  generateSubscriptionKey,
  saveInitialBalance,
  getInitialBalance,
  removeInitialBalance,
  StorageKey,
  BalanceStorageKey,
} from './utils';

export function useDepositFromOutside() {
  const handleBridge = useBridge();

  const [depositFromOutsideMap, setDepositFromOutsideMap] = useState<
    Map<string, DepositFromOutside>
  >(new Map());

  // Refs to store subscription controllers for cleanup - now using Maps for multiple subscriptions
  const solBalanceSubscriptions = useRef<Map<string, AbortController>>(
    new Map(),
  );
  const solUsdcSubscriptions = useRef<Map<string, AbortController>>(new Map());

  const subscribeBalanceChange = useCallback(
    (params: DepositFromOutside, isResuming = false) => {
      const subscriptionKey = generateSubscriptionKey(params);

      // Get existing records from localStorage
      const existingRecordsStr = localStorage.getItem(StorageKey);
      let existingRecords: Record<string, DepositFromOutside> = {};

      if (existingRecordsStr) {
        try {
          existingRecords = JSON.parse(existingRecordsStr);
        } catch (error) {
          console.error('Error parsing localStorage records:', error);
          existingRecords = {};
        }
      }

      // Check if we already have a subscription for this exact params
      if (existingRecords[subscriptionKey]) {
        console.log(
          'Subscription already exists, skipping save for key:',
          subscriptionKey,
        );
      } else {
        // Save new record
        existingRecords[subscriptionKey] = params;
        localStorage.setItem(StorageKey, JSON.stringify(existingRecords));
        console.log('Saved new subscription with key:', subscriptionKey);
      }

      // Update state map
      setDepositFromOutsideMap(
        (prev) => new Map(prev.set(subscriptionKey, params)),
      );

      // Start appropriate subscription based on source network and token
      if (params.sourceNetwork === 'solana') {
        if (params.tokenAddress === SOLANA_MINT) {
          // SOL
          listenSolBalanceChange(params, subscriptionKey, isResuming);
        } else if (params.tokenAddress === SOLANA_USDC_MINT) {
          // USDC on Solana
          listenSolUSDCBalanceChange(params, subscriptionKey, isResuming);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [handleBridge],
  );

  const listenSolBalanceChange = useCallback(
    async (
      params: DepositFromOutside,
      subscriptionKey: string,
      isResuming = false,
    ) => {
      try {
        // Cleanup previous subscription for this key
        const existingController =
          solBalanceSubscriptions.current.get(subscriptionKey);
        if (existingController) {
          existingController.abort();
        }

        const controller = new AbortController();
        solBalanceSubscriptions.current.set(subscriptionKey, controller);

        const connection = new Connection(
          process.env.NEXT_PUBLIC_SOLANA_RPC_URL!,
        );

        // Only save initial balance if this is a new subscription (not resuming)
        if (!isResuming) {
          // Get initial balance and save to localStorage
          const initialBalance = await connection.getBalance(
            new PublicKey(params.sourceAddress),
          );
          const initialBalanceInSol = BigNumber(initialBalance)
            .div(10 ** SOL_DECIMALS)
            .toString();

          // Save initial balance to localStorage
          saveInitialBalance(subscriptionKey, initialBalanceInSol);
        } else {
          console.log(`Resuming SOL subscription for key: ${subscriptionKey}`);
        }

        // Create subscription
        const accountNotifications = await createSolanaRpcSubscriptions(
          process.env.NEXT_PUBLIC_SOLANA_WS_RPC_URL!,
        )
          .accountNotifications(address(params.sourceAddress), {
            commitment: 'confirmed',
          })
          .subscribe({ abortSignal: controller.signal });

        for await (const notification of accountNotifications) {
          const currentLamports = Number(notification.value.lamports);
          const currentBalance = BigNumber(currentLamports)
            .div(10 ** SOL_DECIMALS)
            .toString();

          // Get stored initial balance
          const storedInitialBalance = getInitialBalance(subscriptionKey);

          // Check if balance increased
          if (
            storedInitialBalance &&
            BigNumber(currentBalance).isGreaterThan(storedInitialBalance)
          ) {
            const receivedAmount = BigNumber(currentBalance)
              .minus(storedInitialBalance)
              .toString();
            console.log(
              `SOL balance increased by ${receivedAmount} SOL for key: ${subscriptionKey}`,
            );

            // Trigger bridge
            try {
              await handleBridge({
                uiAmount: receivedAmount,
                sourceNetwork: params.sourceNetwork as 'solana',
                targetNetwork: params.targetNetwork as 'hypercore',
              });

              // Clear subscription after successful bridge
              controller.abort();
              solBalanceSubscriptions.current.delete(subscriptionKey);
              // Remove from localStorage and state
              removeSubscriptionRecord(subscriptionKey);
            } catch (error) {
              console.error('Bridge failed:', error);
            }
          }
        }
      } catch (error) {
        console.error('Error in SOL balance subscription:', error);
        // Cleanup on error
        solBalanceSubscriptions.current.delete(subscriptionKey);
        // Only remove initial balance if this was a new subscription that failed
        if (!isResuming) {
          removeInitialBalance(subscriptionKey);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [handleBridge],
  );

  const listenSolUSDCBalanceChange = useCallback(
    async (
      params: DepositFromOutside,
      subscriptionKey: string,
      isResuming = false,
    ) => {
      try {
        // Cleanup previous subscription for this key
        const existingController =
          solUsdcSubscriptions.current.get(subscriptionKey);
        if (existingController) {
          existingController.abort();
        }

        const controller = new AbortController();
        solUsdcSubscriptions.current.set(subscriptionKey, controller);

        const connection = new Connection(
          process.env.NEXT_PUBLIC_SOLANA_RPC_URL!,
        );

        // Get USDC token account address
        const tokenAccountAddress = await getAssociatedTokenAddress(
          new PublicKey(SOLANA_USDC_MINT),
          new PublicKey(params.sourceAddress),
        );

        // Only save initial balance if this is a new subscription (not resuming)
        if (!isResuming) {
          // Get initial balance and save to localStorage
          let initialBalance = '0';
          try {
            const tokenAccountInfo =
              await connection.getTokenAccountBalance(tokenAccountAddress);
            initialBalance = tokenAccountInfo.value.uiAmountString || '0';
          } catch (_error) {
            // Account might not exist yet
            initialBalance = '0';
          }

          // Save initial balance to localStorage
          saveInitialBalance(subscriptionKey, initialBalance);
        } else {
          console.log(`Resuming USDC subscription for key: ${subscriptionKey}`);
        }

        // Create subscription for token account
        const accountNotifications = await createSolanaRpcSubscriptions(
          process.env.NEXT_PUBLIC_SOLANA_WS_RPC_URL!,
        )
          .accountNotifications(address(tokenAccountAddress.toString()), {
            commitment: 'confirmed',
          })
          .subscribe({ abortSignal: controller.signal });

        for await (const _notification of accountNotifications) {
          // Get current token balance
          try {
            const tokenAccountInfo =
              await connection.getTokenAccountBalance(tokenAccountAddress);
            const currentBalance = tokenAccountInfo.value.uiAmountString || '0';

            // Get stored initial balance
            const storedInitialBalance = getInitialBalance(subscriptionKey);

            // Check if balance increased
            if (
              storedInitialBalance &&
              BigNumber(currentBalance).isGreaterThan(storedInitialBalance)
            ) {
              const receivedAmount = BigNumber(currentBalance)
                .minus(storedInitialBalance)
                .toString();
              console.log(
                `USDC balance increased by ${receivedAmount} USDC for key: ${subscriptionKey}`,
              );

              // Trigger bridge
              try {
                await handleBridge({
                  uiAmount: receivedAmount,
                  sourceNetwork: 'solana_usdc',
                  targetNetwork: 'hypercore',
                });

                // Clear subscription after successful bridge
                controller.abort();
                solUsdcSubscriptions.current.delete(subscriptionKey);

                // Remove from localStorage and state
                removeSubscriptionRecord(subscriptionKey);
              } catch (error) {
                console.error('Bridge failed:', error);
              }
            }
          } catch (error) {
            console.error('Error getting USDC balance:', error);
          }
        }
      } catch (error) {
        console.error('Error in USDC balance subscription:', error);
        // Cleanup on error
        solUsdcSubscriptions.current.delete(subscriptionKey);
        // Only remove initial balance if this was a new subscription that failed
        if (!isResuming) {
          removeInitialBalance(subscriptionKey);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [handleBridge],
  );

  // Helper function to remove subscription record
  const removeSubscriptionRecord = useCallback((subscriptionKey: string) => {
    // Remove from localStorage
    const existingRecordsStr = localStorage.getItem(StorageKey);
    if (existingRecordsStr) {
      try {
        const existingRecords = JSON.parse(existingRecordsStr);
        delete existingRecords[subscriptionKey];
        localStorage.setItem(StorageKey, JSON.stringify(existingRecords));
      } catch (error) {
        console.error('Error updating localStorage:', error);
      }
    }

    // Remove initial balance
    removeInitialBalance(subscriptionKey);

    // Remove from state
    setDepositFromOutsideMap((prev) => {
      const newMap = new Map(prev);
      newMap.delete(subscriptionKey);
      return newMap;
    });
  }, []);

  // Cleanup function for specific subscription
  const stopSubscription = useCallback(
    (subscriptionKey: string) => {
      // Stop SOL subscription
      const solController =
        solBalanceSubscriptions.current.get(subscriptionKey);
      if (solController) {
        solController.abort();
        solBalanceSubscriptions.current.delete(subscriptionKey);
      }

      // Stop SOL USDC subscription
      const solUsdcController =
        solUsdcSubscriptions.current.get(subscriptionKey);
      if (solUsdcController) {
        solUsdcController.abort();
        solUsdcSubscriptions.current.delete(subscriptionKey);
      }

      // Remove subscription record and initial balance
      removeSubscriptionRecord(subscriptionKey);
    },
    [removeSubscriptionRecord],
  );

  // Cleanup function for all subscriptions
  const stopAllSubscriptions = useCallback(() => {
    // Stop all SOL subscriptions
    solBalanceSubscriptions.current.forEach((controller, _key) => {
      controller.abort();
    });
    solBalanceSubscriptions.current.clear();

    // Stop all SOL USDC subscriptions
    solUsdcSubscriptions.current.forEach((controller, _key) => {
      controller.abort();
    });
    solUsdcSubscriptions.current.clear();

    // Clear localStorage and state
    localStorage.removeItem(StorageKey);
    localStorage.removeItem(BalanceStorageKey);
    setDepositFromOutsideMap(new Map());
  }, []);

  // Initialize from localStorage on mount
  useEffect(() => {
    const storedRecordsStr = localStorage.getItem(StorageKey);
    if (storedRecordsStr) {
      try {
        const storedRecords: Record<string, DepositFromOutside> =
          JSON.parse(storedRecordsStr);
        const recordsMap = new Map<string, DepositFromOutside>();

        // Convert object to Map and resume subscriptions
        Object.entries(storedRecords).forEach(([key, params]) => {
          recordsMap.set(key, params);
          // Resume subscription for each record - pass isResuming = true
          subscribeBalanceChange(params, true);
        });

        setDepositFromOutsideMap(recordsMap);
      } catch (error) {
        console.error('Error parsing localStorage records:', error);
        localStorage.removeItem(StorageKey);
      }
    }
  }, [subscribeBalanceChange]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAllSubscriptions();
    };
  }, [stopAllSubscriptions]);

  return {
    subscribeBalanceChange,
    stopSubscription,
    stopAllSubscriptions,
    depositFromOutsideMap,
    activeSubscriptionKeys: Array.from(depositFromOutsideMap.keys()),
  };
}
