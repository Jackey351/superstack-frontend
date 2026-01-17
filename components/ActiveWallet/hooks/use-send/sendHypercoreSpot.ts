import { hyperliquidService } from '@/services/hyperliquid';
import { Hex } from 'viem';
import { AccountToken } from '../../context/useAccountTokenList';

export async function sendHypercoreSpot({
  toAddress,
  payAmountInNative,
  token,
  mainAddressForSigner,
  isUnifiedMode,
}: {
  toAddress: string;
  payAmountInNative: string;
  token: AccountToken;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
}) {
  try {
    // await collectHyperliquidBalance(walletAddress, 'toPerps');

    const res = await hyperliquidService.orders?.spotSend(
      {
        amount: payAmountInNative,
        destination: toAddress as Hex,
        token: `${token.symbol}:${token.address as Hex}`,
      },
      {
        mainAddressForSigner,
        isUnifiedMode,
      },
    );

    if (res?.status === 'ok') {
      return '';
    }
    throw new Error(
      typeof res?.response === 'string'
        ? res.response
        : typeof (res?.response as unknown as { data: string })?.data ===
            'string'
          ? (res?.response as unknown as { data: string })?.data
          : 'Send Failed',
    );
  } catch (error) {
    let errorMessage = '';
    if (error instanceof Error) {
      errorMessage = error.message;
    } else {
      errorMessage = String(error);
    }
    errorMessage =
      errorMessage.length > 300
        ? errorMessage.slice(0, 300) + '...'
        : errorMessage;
    console.error(error);
    throw new Error(errorMessage);
  }
}
