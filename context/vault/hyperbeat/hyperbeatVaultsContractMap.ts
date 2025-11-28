import { VaultId } from 'superstack-wallet-sdk';

export const hyperbeatVaultsContractMap = new Map([
  [
    '0x5e105266db42f78FA814322Bce7f388B4C2e61eb'.toLowerCase(),
    {
      key: 'HyperbeatUSDT',
      signKey: VaultId.HyperbeatUsdt,
      imageUrl: 'https://app.hyperbeat.org/assets/images/vaults/hbUSDT.svg',
      depositableTokens: ['USDT0', 'USR', 'USDE', 'USDHL'],
      withdrawableTokens: ['USDT0'],
      withdrawMethods: ['instant', 'classic'],
      balanceToken: {
        address: '0x5e105266db42f78FA814322Bce7f388B4C2e61eb',
        decimals: 18,
        symbol: 'hbUSDT',
      },
    },
  ],
  [
    '0xc061d38903b99aC12713B550C2CB44B221674F94'.toLowerCase(),
    {
      key: 'HyperbeatUltraUBTC',
      signKey: VaultId.HyperbeatUltraUbtc,
      imageUrl: 'https://app.hyperbeat.org/assets/images/vaults/hbBTC.svg',
      depositableTokens: ['UBTC'],
      withdrawableTokens: ['UBTC'],
      withdrawMethods: ['classic'],
      balanceToken: {
        address: '0xc061d38903b99aC12713B550C2CB44B221674F94',
        decimals: 8,
        symbol: 'hbBTC',
      },
    },
  ],
  [
    '0x6EB6724D8D3D4FF9E24d872E8c38403169dC05f8'.toLowerCase(),
    {
      key: 'HyperbeatXAUt',
      signKey: VaultId.HyperbeatXaut,
      imageUrl: 'https://app.hyperbeat.org/assets/images/vaults/hbXAUt.svg',
      depositableTokens: ['XAUT0'],
      withdrawableTokens: ['XAUT0'],
      withdrawMethods: ['instant', 'classic'],
      balanceToken: {
        address: '0x6EB6724D8D3D4FF9E24d872E8c38403169dC05f8',
        decimals: 18,
        symbol: 'hbXAUt',
      },
    },
  ],
  // [
  //   '0xD66d69c288d9a6FD735d7bE8b2e389970fC4fD42'.toLowerCase(),
  //   {
  //     key: 'HyperbeatVLP',
  //     signKey: VaultId.VentualsVlp,
  //     imageUrl: 'https://app.hyperbeat.org/assets/images/vaults/wvlp.svg',
  //     depositableTokens: [/*'USDC', */ 'USDT0'],
  //     withdrawableTokens: ['USDT0'],
  //     withdrawMethods: ['instant', 'classic'],
  //     balanceToken: {
  //       address: '0xD66d69c288d9a6FD735d7bE8b2e389970fC4fD42',
  //       decimals: 18,
  //       symbol: 'wVLP',
  //     },
  //   },
  // ],
  [
    '0x949a7250Bb55Eb79BC6bCC97fCd1C473DB3e6F29'.toLowerCase(),
    {
      key: 'dnHYPE',
      signKey: VaultId.DnHype,
      imageUrl: 'https://app.hyperbeat.org/assets/images/vaults/dnHYPE.svg',
      depositableTokens: [/*'USDC', */ 'USDT0'],
      withdrawableTokens: ['USDT0'],
      maxCapacity: 20000000,
      capacityTokenSymbol: 'USDT0',
      withdrawMethods: ['instant', 'classic'],
      balanceToken: {
        address: '0x949a7250Bb55Eb79BC6bCC97fCd1C473DB3e6F29',
        decimals: 18,
        symbol: 'hbHYPE',
      },
    },
  ],
  [
    '0x8858A307a85982c2B3CB2AcE1720237f2f09c39B'.toLowerCase(),
    {
      key: 'dnPUMP',
      signKey: VaultId.DnPump,
      imageUrl: 'https://app.hyperbeat.org/assets/images/vaults/dnPUMP.svg',
      depositableTokens: [/*'USDC', */ 'USDT0'],
      withdrawableTokens: ['USDT0'],
      maxCapacity: 10000000,
      capacityTokenSymbol: 'USDT0',
      withdrawMethods: ['instant', 'classic'],
      balanceToken: {
        address: '0x8858A307a85982c2B3CB2AcE1720237f2f09c39B',
        decimals: 18,
        symbol: 'hbPUMP',
      },
    },
  ],
  // [
  //   '0x057ced81348D57Aad579A672d521d7b4396E8a61'.toLowerCase(),
  //   {
  //     key: 'HyperbeatUSDC',
  //     signKey: VaultId.HyperbeatUsdc,
  //     imageUrl: 'https://app.hyperbeat.org/assets/images/vaults/hbUSDC.svg',
  //     depositableTokens: ['USDC'],
  //     withdrawableTokens: ['USDC'],
  //     withdrawMethods: ['instant', 'classic'],
  //     balanceToken: {
  //       address: '0x057ced81348D57Aad579A672d521d7b4396E8a61',
  //       decimals: 18,
  //       symbol: 'hbUSDC',
  //     },
  //   },
  // ],
]);
