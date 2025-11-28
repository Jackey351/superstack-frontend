import { isNil, trim } from 'lodash-es';

export function isEmptyNumber(
  value: string | undefined | null,
): value is string {
  return isNil(value) || !trim(value!);
}
export function isValidNumber(
  value: string | undefined | null,
): value is string {
  return (
    !isEmptyNumber(value) &&
    !Number.isNaN(Number(value)) &&
    Number.isFinite(Number(value))
  );
}
