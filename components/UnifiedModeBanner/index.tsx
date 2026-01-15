'use client';

import { useCrossMargin } from '@/context/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';

export const UNIFIED_BANNER_HEIGHT = 32;

export default function UnifiedModeBanner() {
  const { accountMode } = useCrossMargin();

  if (accountMode !== AccountMode.Unified) {
    return null;
  }

  return (
    <>
      <div style={{ height: UNIFIED_BANNER_HEIGHT }} />
      <div
        style={{ height: UNIFIED_BANNER_HEIGHT }}
        className="fixed top-0 right-0 left-0 z-50 flex items-center justify-center border-b border-[#0092ff]/5 bg-[#0092ff]/8"
      >
        <span className="text-blue pt-[1px] text-xs font-medium">
          You are in Unified Mode
        </span>
      </div>
    </>
  );
}
