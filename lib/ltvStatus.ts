export enum LTVStatus {
  Safe = 'Safe',
  Warning = 'Warning',
  AtRisk = 'At Risk',
}

export const getLTVStatus = (
  currentLtv: number,
  marginLtv: number,
  liquidationLtv: number,
): LTVStatus => {
  if (currentLtv >= liquidationLtv) return LTVStatus.AtRisk;
  if (currentLtv >= marginLtv) return LTVStatus.Warning;
  return LTVStatus.Safe;
};
