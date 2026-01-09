'use client';

import { useCrossMargin } from '@/context/crossMargin';
import Credit from './Credit';
import MarginV2 from './MarginV2';

export default function MarginPageContent() {
  const { isCrossMarginEnabled } = useCrossMargin();

  return isCrossMarginEnabled ? <MarginV2 /> : <Credit />;
}
