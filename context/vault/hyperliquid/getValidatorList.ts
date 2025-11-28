import {
  DelegationsResponse,
  ValidatorSummariesResponse,
} from '@nktkas/hyperliquid';

function convertStatsArrayToMap(
  statsArray: ValidatorSummariesResponse[number]['stats'],
) {
  return new Map(statsArray);
}

export interface ValidatorItem {
  name: string;
  validator: string;
  description: string;
  stake: number;
  userStake: string;
  uptime: string | undefined;
  apr: string | undefined;
  status: 'active' | 'inactive' | 'offline';
  commission: string;
  lockedUntilTimestamp: number;
}
export function getValidatorList(
  validatorSummaries: ValidatorSummariesResponse,
  delegations: DelegationsResponse,
): ValidatorItem[] {
  const timePeriod = 'week';
  const maxSamples = Math.max(
    ...validatorSummaries.map((validator) => {
      const statsMap = convertStatsArrayToMap(validator.stats);
      return statsMap.get(timePeriod)?.nSamples ?? 0;
    }),
  );

  const delegationsMap: Record<string, DelegationsResponse[number]> = {};
  for (const delegation of delegations) {
    delegationsMap[delegation.validator] = delegation;
  }

  return validatorSummaries.map((validator) => {
    const statsMap = convertStatsArrayToMap(validator.stats);
    const uptimeFraction = statsMap.get(timePeriod)?.uptimeFraction;
    const predictedApr = statsMap.get(timePeriod)?.predictedApr;
    const hasFullData = statsMap.get(timePeriod)?.nSamples === maxSamples;
    const delegation = delegationsMap[validator.validator];

    return {
      name: validator.name,
      validator: validator.validator,
      description: validator.description,
      stake: validator.stake,
      userStake: delegation?.amount ?? '0',
      uptime: hasFullData ? uptimeFraction : undefined,
      apr: hasFullData ? predictedApr : undefined,
      status: validator.isActive
        ? validator.isJailed
          ? 'offline'
          : 'active'
        : 'inactive',
      commission: validator.commission,
      lockedUntilTimestamp: delegation?.lockedUntilTimestamp ?? 0,
    };
  });
}
