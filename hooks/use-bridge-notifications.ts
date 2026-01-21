import { useEffect, useCallback, useRef } from 'react';
import { subscribeWsUpdate } from '@/lib/websocket';
import {
  getLatestBridgeNotification,
  markNotificationAsRead,
  type Notification,
  type BridgeNotificationMetadata,
} from '@/api/notifications';
import {
  useDepositStatus,
  DepositStatus,
  useTargetChain,
  ChainType,
} from '@/components/DepositModal/store';
import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
import { useActiveWallet } from '@/context/wallet';

type BridgeNotificationMessageType = 'usernotification';

interface BridgeNotificationMessage {
  message_type: BridgeNotificationMessageType;
  message: {
    subscriptionId: string;
    notification: Notification;
  };
}

const DEPOSIT_STATUS_CONFIRM_TIMEOUT = 5000;
let _timeout: NodeJS.Timeout;
// Only deposits will have websocket message push, because frontend transfers to forward-1 address for auto bridge; withdrawals require frontend to manually bridge;
export function useBridgeNotifications() {
  const { wallet } = useActiveWallet();
  const userId = wallet?.userId;
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);
  const processedNotificationsRef = useRef<Set<string>>(new Set());
  const transferToSpotBridgeIdsRef = useRef<Set<string>>(new Set());
  const confirmedBridgeIdsRef = useRef<Set<string>>(new Set());
  const [depositStatus, setDepositStatus] = useDepositStatus();
  // const [, setWithdrawStatus] = useWithdrawStatus();
  const depositStatusIdelTimeout = useRef<NodeJS.Timeout | null>(null);
  const [targetChain] = useTargetChain();

  useEffect(() => {
    if (
      _timeout !== undefined &&
      (depositStatus.status === DepositStatus.SIGNING ||
        depositStatus.status === DepositStatus.APPROVING ||
        depositStatus.status === DepositStatus.DEPOSITING ||
        depositStatus.status === DepositStatus.BRIDGING)
    ) {
      clearTimeout(_timeout);
    }
  }, [depositStatus.status]);

  const updateBridgeStatus = useCallback(
    async (notification: Notification, timeout: number = 5000) => {
      // Prevent duplicate updates for the same notification
      if (processedNotificationsRef.current.has(notification.id)) {
        return;
      }
      processedNotificationsRef.current.add(notification.id);

      const metadata = notification.metadata as BridgeNotificationMetadata;
      const payStatus = metadata.bridge.pay_status;
      const userNetwork = metadata.user_network;
      const targetNetwork = metadata.target_network;

      // Determine if this is a deposit or withdraw based on target network
      const isDeposit =
        targetNetwork === 'hypercore' || targetNetwork === 'hyperevm';

      // Determine status and message based on pay_status
      if (payStatus === 'pending') {
        if (isDeposit) {
          setDepositStatus({
            status: DepositStatus.BRIDGING,
            fromChainName: userNetwork,
            toChainName:
              targetNetwork === 'hypercore' ? 'HyperCore' : 'HyperEVM',
            currentStep: 2,
            totalSteps: 2,
          });
        } else {
          // setWithdrawStatus({
          //   status: WithdrawStatus.BRIDGING,
          //   fromChainName: 'HyperCore',
          //   toChainName: userNetwork,
          //   currentStep: 1,
          //   totalSteps: 1,
          // });
        }
      } else if (payStatus === 'confirmed') {
        if (isDeposit) {
          if (
            metadata.bridge?.details?.id &&
            !confirmedBridgeIdsRef.current.has(metadata.bridge.details.id)
          ) {
            setDepositStatus({
              status: DepositStatus.COMPLETED,
              token: metadata.bridge.details?.user_network || 'USDC',
              amount: metadata.bridge.payable,
            });
            window.dispatchEvent(new Event('deposit-finished'));

            confirmedBridgeIdsRef.current.add(metadata.bridge.details.id);
          }

          // If targetNetwork is hypercore_spot, execute await collectHyperliquidBalance('toSpot', payAmountInNative);
          if (targetChain === ChainType.HYPERCORE_SPOT) {
            if (
              metadata.bridge?.details?.id &&
              !transferToSpotBridgeIdsRef.current.has(
                metadata.bridge.details.id,
              )
            ) {
              transferToSpotBridgeIdsRef.current.add(
                metadata.bridge.details.id,
              );
              if (!wallet?.ethereumAddress) {
                throw new Error('Wallet address is required');
              }
              await collectHyperliquidBalance({
                walletAddress: wallet?.ethereumAddress,
                mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
                isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
                direction: 'toSpot',
                amount: metadata.bridge.payable,
              });
            }
          }
        } else {
          // setWithdrawStatus({
          //   status: WithdrawStatus.COMPLETED,
          //   token: metadata.bridge.details?.user_network || 'USDC',
          //   amount: metadata.bridge.payable,
          // });
        }
      } else if (payStatus.includes('error') || payStatus.includes('failed')) {
        if (isDeposit) {
          setDepositStatus({
            status: DepositStatus.ERROR,
          });
        } else {
          // setWithdrawStatus({
          //   status: WithdrawStatus.ERROR,
          // });
        }
      }

      // Mark notification as read
      try {
        markNotificationAsRead(notification.id, {
          user_id: notification.user_id,
        });
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }

      // Auto-clear status after success or error
      if (
        payStatus === 'confirmed' ||
        payStatus.includes('error') ||
        payStatus.includes('failed')
      ) {
        await new Promise((resolve) => {
          _timeout = setTimeout(() => {
            if (isDeposit) {
              setDepositStatus({
                status: DepositStatus.IDLE,
              });
            } else {
              // setWithdrawStatus({
              //   status: WithdrawStatus.IDLE,
              // });
            }
            resolve(true);
          }, timeout);
        });

        if (depositStatusIdelTimeout.current) {
          clearTimeout(depositStatusIdelTimeout.current);
          depositStatusIdelTimeout.current = null;
        }
      }
    },
    [
      setDepositStatus,
      targetChain,
      wallet?.ethereumAddress,
      wallet?.ethereumMainAddress,
      wallet?.isMainUnifiedMode,
    ],
  );

  const loadLatestBridgeNotification = useCallback(async () => {
    if (!userId) return;

    try {
      const latestNotifications = await getLatestBridgeNotification(userId);

      if (latestNotifications) {
        //TODO: filter duplicate notifications by bridge.details.id
        const filtered: Record<string, Notification> = {};
        for (const notification of latestNotifications) {
          if (notification.metadata?.bridge?.details?.id) {
            filtered[notification.metadata.bridge.details.id] = notification;
          }
        }

        const notifications = Object.values(filtered);
        // read notifications that not shows up
        for (const notification of latestNotifications) {
          if (!notifications.find((n) => n.id === notification.id)) {
            markNotificationAsRead(notification.id, {
              user_id: notification.user_id,
            });
          }
        }
        for (const notification of notifications) {
          await updateBridgeStatus(
            notification,
            notifications.length > 1 ? 2000 : 5000,
          );
        }
      }
    } catch (error) {
      console.error('Failed to load latest bridge notification:', error);
    }
  }, [userId, updateBridgeStatus]);

  const handleWebSocketMessage = useCallback(
    (message: BridgeNotificationMessage) => {
      const notification = message.message.notification;

      // Only handle bridge transaction status updates
      if (
        notification.notification_type === 'bridge_transaction_status_update'
      ) {
        updateBridgeStatus(notification);
      }
    },
    [updateBridgeStatus],
  );

  useEffect(() => {
    const handleDepositStatusConfirmTimeout = () => {
      if (depositStatusIdelTimeout.current) {
        clearTimeout(depositStatusIdelTimeout.current);
      }
      const timeout = setTimeout(() => {
        loadLatestBridgeNotification();
        depositStatusIdelTimeout.current = null;
      }, DEPOSIT_STATUS_CONFIRM_TIMEOUT);
      depositStatusIdelTimeout.current = timeout;
    };
    window.addEventListener(
      'deposit-status-confirm-timeout',
      handleDepositStatusConfirmTimeout,
    );
    return () => {
      window.removeEventListener(
        'deposit-status-confirm-timeout',
        handleDepositStatusConfirmTimeout,
      );
    };
  }, [loadLatestBridgeNotification]);

  useEffect(() => {
    if (!userId) {
      // Clean up subscription if wallet is disconnected
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
      return;
    }

    // Load latest notification on mount
    setTimeout(() => {
      loadLatestBridgeNotification();
    }, 1000); // add some delay to avoid shows too fast

    // Subscribe to WebSocket notifications
    const subscription = subscribeWsUpdate('usernotification', {
      type: 'usernotifications',
      user_id: userId,
    }).subscribe(handleWebSocketMessage, {
      onError: (error) => {
        console.error('WebSocket notification error:', error);
      },
    });

    subscriptionRef.current = subscription;

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, [
    userId,
    handleWebSocketMessage,
    loadLatestBridgeNotification,
    depositStatusIdelTimeout,
  ]);

  return {
    updateBridgeStatus,
    loadLatestBridgeNotification,
  };
}
