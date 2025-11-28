export const hyperunitGenerateAddress = async (
  {
    srcChain,
    dstChain,
    asset,
    dstAddr,
  }: {
    srcChain: string;
    dstChain: string;
    asset: string;
    dstAddr: string;
  },
  { useFallback = false }: { useFallback?: boolean } = {},
): Promise<{
  address: string;
  signatures: {
    'field-node': string;
    'hl-node': string;
    'node-1': string;
  };
  status: 'OK';
}> => {
  if (!srcChain || !dstChain || !asset || !dstAddr) {
    throw new Error('Invalid parameters');
  }

  const response = useFallback
    ? await fetch(
        `${process.env.NEXT_PUBLIC_API_PROXY_BASE_URL}/gen/${srcChain}/${dstChain}/${asset}/${dstAddr}`,
        {
          headers: {
            'x-dest-domain': 'api.hyperunit.xyz',
          },
        },
      )
    : await fetch(
        `https://api.hyperunit.xyz/gen/${srcChain}/${dstChain}/${asset}/${dstAddr}`,
      );
  const data = await response.json();
  return data;
};

export const hyperunitEstimateFee = async ({
  useFallback = false,
}: { useFallback?: boolean } = {}) => {
  let response: Response | null = null;
  try {
    response = await fetch(`https://api.hyperunit.xyz/estimate-fees`);
  } catch {
    useFallback = true;
  }

  if (useFallback || !response?.ok) {
    useFallback = true;
    response = await fetch(
      `${process.env.NEXT_PUBLIC_API_PROXY_BASE_URL}/estimate-fees`,
      {
        headers: {
          'x-dest-domain': 'api.hyperunit.xyz',
        },
      },
    );
  }
  return {
    data: await response.json(),
    useFallback,
  };
};
