'use client';

import { searchSpotsData } from '@/api/markets';
import { isAddress } from '@solana/kit';
import { useQuery } from '@tanstack/react-query';
import { trim } from 'lodash-es';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useMemo } from 'react';

export function useTokenMint() {
  const { tokenId } = useParsePerpsId();

  const basicCondition = useMemo(
    () =>
      !!tokenId &&
      !isAddress(tokenId) &&
      tokenId === process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL,
    [tokenId],
  );

  const { data: spotsData } = useQuery({
    queryKey: ['spot-search', { context: tokenId }],
    queryFn: ({ queryKey: [, params] }) => searchSpotsData(params),
    enabled: basicCondition && trim(tokenId).length > 0,
  });

  const tokenMint = useMemo(
    () =>
      basicCondition
        ? (spotsData?.tokens.find(
            (token) =>
              token.chain === 'solana' &&
              token.symbol.toUpperCase() === tokenId.toUpperCase(),
          )?.tokenMint ?? '')
        : tokenId,
    [spotsData, tokenId, basicCondition],
  );

  return {
    tokenMint,
  };
}
