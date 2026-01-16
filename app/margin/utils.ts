export type MarginStatus = 'safe' | 'warning' | 'at-risk' | null;

export const getMarginStatus = (
  marginLevel: number | undefined,
): MarginStatus => {
  if (marginLevel === undefined || marginLevel === 0) return 'safe';
  if (marginLevel > 1.2) return 'safe';
  if (marginLevel >= 1.1) return 'warning';
  if (marginLevel >= 1.05) return 'at-risk';
  return null;
};
