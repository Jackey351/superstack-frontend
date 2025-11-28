import { mergeWith } from 'lodash-es';
import { PartialDeep } from 'type-fest';

export function deepMerge<T>(oldObj: T, newObj: PartialDeep<T> | undefined) {
  return mergeWith(newObj, oldObj, (obj, src) => {
    if (obj === undefined || obj === null || /^\s*$/.test(obj)) {
      return src;
    }
    if (
      typeof obj === 'string' ||
      typeof obj === 'number' ||
      typeof obj === 'boolean'
    ) {
      return obj;
    }
    return undefined;
  });
}
