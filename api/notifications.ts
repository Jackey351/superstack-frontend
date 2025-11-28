/* eslint-disable @typescript-eslint/no-explicit-any */
import { request } from '@/lib/request';

export interface BridgeNotificationMetadata {
  bridge: {
    user_id: string;
    transaction_id: string;
    receive_status: string;
    pay_status: string;
    message: string;
    receivable: string;
    payable: string;
    received: string;
    paid: string;
    eta: number;
    details: {
      id: string;
      user_id: string;
      user_address: string;
      user_network: string;
      target_address: string;
      target_network: string;
      receivable: string;
      received: string;
      payable: string;
      paid: string;
      price: string;
      receive_tx: string | null;
      pay_tx: string | null;
      receive_updated_at: string | null;
      pay_updated_at: string | null;
      deposit_external_tx: string | null;
      is_fast_path: boolean;
      extra: any;
      user_original_address: string | null;
      sig: string;
      retries: number;
      created_at: string;
      updated_at: string;
    };
  };
  transaction_id: string;
  user_id: string;
  previous_receive_status: string;
  current_receive_status: string;
  previous_pay_status: string;
  current_pay_status: string;
  receive_tx: string | null;
  pay_tx: string | null;
  deposit_external_tx: string | null;
  user_network: string;
  target_network: string;
  user_address: string;
  target_address: string;
}

export interface Notification {
  id: string;
  user_id: string;
  notification_type: string;
  title: string;
  body: string;
  metadata: BridgeNotificationMetadata | Record<string, any>;
  is_read: boolean;
  created_at: number;
  read_at: number | null;
}

export interface GetNotificationsResponse {
  user_id: string;
  notifications: Notification[];
  has_more: boolean;
  limit: number;
  next_timestamp: number | null;
}

export interface GetNotificationsParams {
  user_id: string;
  limit?: number;
  before_timestamp?: number;
  only_unread?: boolean;
  all?: boolean;
}

export interface MarkNotificationReadParams {
  user_id: string;
}

export interface MarkNotificationReadResponse {
  success: boolean;
  notification_id: string;
}

/**
 * Get paginated notifications for a user
 */
export async function fetchNotifications(
  params: GetNotificationsParams,
): Promise<GetNotificationsResponse> {
  const response = await request.get<GetNotificationsResponse>(
    '/api/notifications',
    {
      params,
    },
  );
  return response;
}

/**
 * Mark a notification as read
 */
export async function markNotificationAsRead(
  notificationId: string,
  params: MarkNotificationReadParams,
): Promise<MarkNotificationReadResponse> {
  const response = await request.post<MarkNotificationReadResponse>(
    `/api/notifications/${notificationId}/read`,
    { data: params },
  );
  return response;
}

/**
 * Get the latest unread bridge notification for a user
 */
export async function getLatestBridgeNotification(
  userId: string,
): Promise<Notification[] | null> {
  try {
    const response = await fetchNotifications({
      user_id: userId,
      limit: 50,
      only_unread: true,
    });

    // Find the most recent bridge_transaction_status_update notification
    const bridgeNotification = response.notifications.filter(
      (notification) =>
        notification.notification_type === 'bridge_transaction_status_update',
    );

    return bridgeNotification || null;
  } catch (error) {
    console.error('Failed to fetch latest bridge notification:', error);
    return null;
  }
}
