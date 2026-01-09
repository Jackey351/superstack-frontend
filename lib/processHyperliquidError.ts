/* eslint-disable @typescript-eslint/no-explicit-any */
export function processHyperliquidError(
  res: any,
  errorClass?: new (message: string) => Error,
) {
  let error = '';
  if (res?.status === 'err') {
    error = res?.response ?? 'unknown error';
  } else {
    res?.response?.data?.statuses?.forEach((status: any) => {
      if (typeof status === 'object' && 'error' in status) {
        if (
          status.error.includes(
            'Insufficient native token balance for token transfer gas',
          )
        ) {
          error = "You don't have enough HYPE balance for token transfer gas";
        } else if (/User or API Wallet.*does not exist/.test(status.error)) {
          error = 'Please deposit to activate your account';
        } else if (
          status?.error?.includes('Builder fee has not been approved')
        ) {
          error =
            'Builder fee has not been approved. Please deposit USDC to activate your account';
        } else {
          error = String(status.error);
        }
      }
    });
  }

  if (error) {
    throw new (errorClass || Error)(error);
  }
}
