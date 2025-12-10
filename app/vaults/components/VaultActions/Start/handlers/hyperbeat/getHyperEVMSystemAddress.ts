import { VaultActionsToken } from '@/app/vaults/components/VaultActions/context/useTokenList';

export function getHyperEVMSystemAddress(
  selectedToken: VaultActionsToken,
): string {
  if (selectedToken.isHYPE) {
    return '0x2222222222222222222222222222222222222222';
  }
  const t = BigInt('0x2000000000000000000000000000000000000000');
  return '0x'.concat((t + BigInt(selectedToken.hypercoreIndex)).toString(16));
}
