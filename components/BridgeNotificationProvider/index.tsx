'use client';

import React from 'react';
import { useBridgeNotifications } from '@/hooks/use-bridge-notifications';

/**
 * Global provider component that handles bridge notifications
 * This component should be placed at the root level of the application
 */
export function BridgeNotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Initialize bridge notifications hook
  useBridgeNotifications();

  return <>{children}</>;
}
