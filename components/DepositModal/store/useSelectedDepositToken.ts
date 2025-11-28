import { useAtomValue, useSetAtom } from 'jotai';
import { useMemo } from 'react';
import { selectedTokenIdAtom, selectedTokenInfoAtom } from '.';

export const useSelectedDepositToken = () => {
  const selectedToken = useAtomValue(selectedTokenInfoAtom);
  const setSelectedTokenId = useSetAtom(selectedTokenIdAtom);
  return useMemo(
    () => [selectedToken, setSelectedTokenId] as const,
    [selectedToken, setSelectedTokenId],
  );
};
