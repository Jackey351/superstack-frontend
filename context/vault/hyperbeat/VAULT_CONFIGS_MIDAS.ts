export const VAULT_CONFIGS_MIDAS = {
  usdt: {
    name: 'Hyperbeat USDT',
    provider: 'midas',
    tokenSymbol: 'hbUSDT',
    description:
      'The best risk-adjusted return on your USDT, dynamically allocating capital through strategies typically exclusive to institutions now democratised for all.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/hbUSDT.svg',
    coingeckoId: 'USDT',
    platformFee: 1,
    vaultDecimals: 18,
    apy: 20.31,
    referrerId: 23,
    depositsDisabled: !1,
    vaultContract: '0x5e105266db42f78FA814322Bce7f388B4C2e61eb',
    issuance: '0xbE8A4f1a312b94A712F8E5367B02ae6E378E6F19',
    redemption: '0xC898a5cbDb81F260bd5306D9F9B9A893D0FdF042',
    oracle: '0xac3d811f5ff30aa3ab4b26760d0560faf379536a',
    tokenPriceOracle: '0x5e21f6530f656A38caE4F55500944753F662D184',
    solverEnabled: !0,
    solverContract: '0x5e7eaadb625d0f2b4d7761621d70875baf303f05',
    depositTokens: [
      {
        displayName: 'USDT0',
        image: '/assets/icons/tokens/usdt0.png',
        address: '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb',
        decimals: 6,
      },
      {
        displayName: 'USDe',
        image: '/assets/icons/tokens/usde.svg',
        address: '0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34',
        decimals: 18,
      },
      {
        displayName: 'USR',
        image: '/assets/icons/tokens/usr.svg',
        address: '0x0aD339d66BF4AeD5ce31c64Bc37B3244b6394A77',
        decimals: 18,
      },
      {
        displayName: 'USDHL',
        image: '/assets/icons/tokens/usdhl.svg',
        address: '0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5',
        decimals: 6,
      },
    ],
    withdrawTokens: [
      {
        displayName: 'USDT0',
        image: '/assets/icons/tokens/usdt0.png',
        address: '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb',
        decimals: 6,
      },
    ],
    rewards: [
      {
        image: '/assets/icons/tokens/hyperbeat.svg',
        name: 'Hearts',
        tooltipInfo:
          'Accrued Hearts reflect in the weekly distribution. The breakdown per vault is not publicly disclosed as the Hearts formula is private.',
        link: 'https://hyperbeat.org',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/hypurrfi.svg',
        name: 'Hypurrfi',
        tooltipInfo: 'Hypurrfi points earned from depositing into this vault.',
        link: 'https://www.hypurr.fi/en-us/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/hyperswap.svg',
        name: 'Hyperswap',
        tooltipInfo:
          'Hyperswap points are no longer earned as their points campaign has finalised. This tab shows your accrued Hyperswap points claimable upon their launch.',
        link: 'https://hyperswap.exchange/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/ethena.svg',
        name: 'Sats',
        tooltipInfo: 'Sats points, for USDe depositors.',
        link: 'https://hyperliquid.xyz/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/felix.svg',
        name: 'Felix',
        tooltipInfo: 'Felix points earned from depositing into this vault.',
        link: 'https://www.usefelix.xyz/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/hyperlend.svg',
        name: 'Hyperlend',
        tooltipInfo: 'Hyperlend points earned from depositing into this vault.',
        link: 'https://hyperlend.finance/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/theo.svg',
        name: 'Theo',
        tooltipInfo: 'Theo points earned from depositing into this vault.',
        link: 'https://theo.xyz/',
        multiplier: 1,
      },
    ],
    baseAsset: {
      displayName: 'USDT0',
      image: '/assets/icons/tokens/usdt.svg',
      address: '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb',
      decimals: 18,
    },
    audits: [
      {
        name: 'Hacken 1',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a',
      },
      {
        name: 'Hacken 2',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a',
      },
      {
        name: 'Sherlock',
        link: 'https://audits.sherlock.xyz/contests/332',
      },
    ],
    faq: [
      {
        question: 'What is the Hyperbeat USDT vault?',
        answer:
          'The Hyperbeat USDT vault is an automated DeFi strategy vault that provides users a simple access point to use their USDT in the HyperEVM ecosystem. Assets are deployed to generate real yield and earn exclusive incentives from partners.',
      },
      {
        question: 'What happens to deposited assets?',
        answer:
          'Deposited assets are deployed into HyperEVM protocols to generate real yield and earn exclusive incentives.',
      },
      {
        question: 'Can I withdraw from the Hyperbeat USDT vault?',
        answer:
          'Yes, you can withdraw from the Hyperbeat USDT vault. There are two withdrawal options available: Instant Redemption and Classic Redemption. Instant Redemption allows for immediate withdrawals when there is sufficient liquidity, but incurs a 0.5% early withdrawal fee. Alternatively, users can select the Classic Redemption option, which processes the withdrawal within 3 working days without slippage or fees.',
      },
      {
        question: 'Why do withdrawals take three working days? ',
        answer:
          'Assets are used in on-chain strategies that need time to unwind safely. The three working day withdrawal period helps avoid slippage and ensures efficient exits.',
      },
      {
        question: 'Is the Hyperbeat USDT vault audited?',
        answer:
          "Yes, the vault is audited by <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a' target='_blank' rel='noopener noreferrer'>Hacken 1</a>, <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a' target='_blank' rel='noopener noreferrer'>Hacken 2</a> and <a class='underline' href='https://audits.sherlock.xyz/contests/332' target='_blank' rel='noopener noreferrer'>Sherlock</a>.",
      },
      {
        question: 'Will I be charged fees while in the vault?',
        answer:
          'A 20% performance fee is charged, prorated based on how long your funds remain in the vault.',
      },
      {
        question: 'What are the risks involved?',
        answer:
          'Liquid vaults carry smart contract risks along with varying levels of economic risk. This particular vault engages in liquidity provision, which may lead to impermanent loss.',
      },
      {
        question: 'Who is the strategy manager? ',
        answer:
          "<a class='underline' href='https://mevcapital.com/' target='_blank' rel='noopener noreferrer'>MEV Capital</a> is a risk manager with over $350m in assets under management, specializing in optimizing investment strategies in DeFi under a market neutral mandate.",
      },
      {
        question: 'How frequently are price oracle updates performed?',
        answer:
          'Price oracle updates occur daily on weekdays. Each update reflects the yield accrued in the vault, resulting in an increase in the hbUSDT exchange rate.',
      },
    ],
    howItWorks: [
      'Deposit USDT0, USDe, USR and USDHL',
      'Assets are dynamically managed to provide the best risk-adjusted return on your USDT0',
      'Earn yield + rewards from HyperEVM ecosystem',
    ],
    strategyProvider: {
      name: 'MEV Capital',
      link: 'https://mevcapital.com/',
    },
    infrastructureProvider: {
      name: 'Midas',
      link: 'https://midas.app/',
    },
    performanceFee: '20%',
    withdrawalLockPeriod: '3 working days',
    depositLockPeriod: '0',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          JSON.stringify({
            chain: 'hyper_evm',
            address: '0x5e105266db42f78FA814322Bce7f388B4C2e61eb',
          }),
        ],
      },
      launchDate: '2025-05-09',
      availableTimeframes: [
        {
          value: 'monthly',
          label: 'Daily',
        },
        {
          value: 'hourly',
          label: 'Hourly',
        },
      ],
    },
    positions: [
      {
        name: 'Hyperliquid',
        position: 'HYPE basis trade',
        allocation: 40.1,
      },
      {
        name: 'Hyperliquid',
        position: 'FARTCOIN basis trade',
        allocation: 16.1,
      },
      {
        name: 'Hyperliquid',
        position: 'PUMP basis trade',
        allocation: 9.89,
      },
      {
        name: 'Felix',
        position: 'Supply USDT0',
        allocation: 4.89,
      },
      {
        name: 'Felix',
        position: 'Supply USDhl',
        allocation: 8.38,
      },
      {
        name: 'Hyperlend',
        position: 'Supply USDT0',
        allocation: 7.65,
      },
      {
        name: 'HyperSwap',
        position: 'RLP/USR',
        allocation: 2.4,
      },
      {
        name: 'HyperSwap',
        position: 'USDT0/USDE',
        allocation: 1.1,
      },
      {
        name: 'HyperLend',
        position: 'wHLP',
        allocation: 3.96,
      },
      {
        name: 'Hyperliquid',
        position: 'HLP',
        allocation: 2.56,
      },
      {
        name: 'IDLE',
        position: 'USDT0/USDE/USR',
        allocation: 2.97,
      },
    ],
    apyToolTip: '3-day trailing APY without accounting for points incentives.',
    liquidityLink:
      'https://app.hyperswap.exchange/#/add/0x5e105266db42f78FA814322Bce7f388B4C2e61eb/0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb/3000?referral=Hyperbeat',
  },
  xaut: {
    name: 'Hyperbeat XAUt',
    provider: 'midas',
    tokenSymbol: 'hbXAUt',
    description:
      'The best risk-adjusted return on your XAUt, dynamically allocating capital through strategies typically exclusive to institutions now democratised for all.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/hbXAUt.svg',
    coingeckoId: 'XAUt',
    platformFee: 0,
    vaultDecimals: 18,
    apy: 1,
    referrerId: 23,
    depositsDisabled: !1,
    vaultContract: '0x6EB6724D8D3D4FF9E24d872E8c38403169dC05f8',
    issuance: '0x48fb106Ef0c0C1a19EdDC9C5d27A945E66DA1C4E',
    redemption: '0xD26bB9B45140D17eF14FbD4fCa8Cf0d610ac50E7',
    oracle: '0xf3dB9f59f9C90495D1c9556fC5737A679720921d',
    tokenPriceOracle: '0xA3A75Fd9f19bd334605f59527552DBC6c7f6fD88',
    tokenPriceId:
      '0x765d2ba906dbc32ca17cc11f5310a89e9ee1f6420508c63861f2f8ba4ee34bb2',
    depositTokens: [
      {
        displayName: 'XAUt',
        image: '/assets/icons/tokens/xaut.png',
        address: '0xf4D9235269a96aaDaFc9aDAe454a0618eBE37949',
        decimals: 6,
      },
    ],
    withdrawTokens: [
      {
        displayName: 'XAUt',
        image: '/assets/icons/tokens/xaut.png',
        address: '0xf4D9235269a96aaDaFc9aDAe454a0618eBE37949',
        decimals: 6,
      },
    ],
    rewards: [
      {
        image: '/assets/icons/tokens/hyperbeat.svg',
        name: 'Hearts',
        tooltipInfo:
          'Accrued Hearts reflect in the weekly distribution. The breakdown per vault is not publicly disclosed as the Hearts formula is private.',
        link: 'https://hyperbeat.org',
        multiplier: 1,
      },
    ],
    baseAsset: {
      displayName: 'XAUt',
      image: '/assets/icons/tokens/xaut.png',
      address: '0xf4D9235269a96aaDaFc9aDAe454a0618eBE37949',
      decimals: 18,
    },
    audits: [
      {
        name: 'Hacken 1',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a',
      },
      {
        name: 'Hacken 2',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a',
      },
      {
        name: 'Sherlock',
        link: 'https://audits.sherlock.xyz/contests/332',
      },
    ],
    faq: [
      {
        question: 'What is the Hyperbeat XAUt (Gold) vault?',
        answer:
          'The Hyperbeat XAUt (Gold) vault is an automated DeFi strategy vault that provides users a simple access point to use their XAUt in the HyperEVM ecosystem. Assets are deployed to generate real yield and earn exclusive incentives from partners.',
      },
      {
        question: 'What happens to deposited assets?',
        answer:
          'Deposited assets are deployed into HyperEVM protocols to generate real yield and earn exclusive incentives,',
      },
      {
        question: 'Can I withdraw from the Hyperbeat XAUt (Gold) vault?',
        answer:
          'Yes, you can withdraw from the Hyperbeat XAUt vault. However, please note that withdrawals are subject to a processing period and may take up to three working days to complete.',
      },
      {
        question: 'Why do withdrawals take three working days? ',
        answer:
          'Assets are used in on-chain strategies that need time to unwind safely. The three working day withdrawal period helps avoid slippage and ensures efficient exits.',
      },
      {
        question: 'Is the Hyperbeat XAUt vault audited?',
        answer:
          "Yes, the vault is audited by <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a' target='_blank' rel='noopener noreferrer'>Hacken 1</a>, <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a' target='_blank' rel='noopener noreferrer'>Hacken 2</a> and <a class='underline' href='https://audits.sherlock.xyz/contests/332' target='_blank' rel='noopener noreferrer'>Sherlock</a>.",
      },
      {
        question: 'Will I be charged fees while in the vault?',
        answer:
          'A 0% annual platform fee and a 20% performance fee (above a 2% hurdle rate) is charged, prorated based on how long your funds remain in the vault.',
      },
      {
        question: 'What are the risks involved?',
        answer:
          'Liquid vaults carry smart contract risks along with varying levels of economic risk. This particular vault engages in liquidity provision, which may lead to impermanent loss.',
      },
      {
        question: 'Who is the strategy manager? ',
        answer:
          "<a class='underline' href='https://mevcapital.com/' target='_blank' rel='noopener noreferrer'>MEV Capital</a> is a risk manager with over $350m in assets under management, specializing in optimizing investment strategies in DeFi under a market neutral mandate.",
      },
    ],
    howItWorks: [
      'Deposit XAUt',
      'Assets are dynamically managed to provide the best risk-adjusted return on your XAUt',
      'Earn yield on your XAUt',
    ],
    strategyProvider: {
      name: 'MEV Capital',
      link: 'https://mevcapital.com/',
    },
    infrastructureProvider: {
      name: 'Midas',
      link: 'https://midas.app/',
    },
    performanceFee: '10%',
    withdrawalLockPeriod: '3 working days',
    depositLockPeriod: '0',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          JSON.stringify({
            chain: 'hyper_evm',
            address: '0x6EB6724D8D3D4FF9E24d872E8c38403169dC05f8',
          }),
        ],
      },
      launchDate: '2025-06-11',
      availableTimeframes: [
        {
          value: 'monthly',
          label: 'Daily',
        },
        {
          value: 'hourly',
          label: 'Hourly',
        },
      ],
    },
    positions: [
      {
        name: 'Morpho / Hyperliquid',
        position: 'HYPE basis trade',
        allocation: 29.2,
      },
      {
        name: 'Morpho / Hyperliquid',
        position: 'PUMP basis trade',
        allocation: 11.8,
      },
      {
        name: 'Idle',
        position: 'XAUt',
        allocation: 59,
      },
    ],
    apyToolTip: 'Target APY',
  },
  lsthype: {
    name: 'Hyperbeat lstHYPE',
    provider: 'midas',
    tokenSymbol: 'lstHYPE',
    description:
      'An automated, non custodial DeFi strategy for your preferred liquid staked HYPE token (i.e. kHYPE or stHYPE). The vault automates allocation of your LST across HyperEVM ecosystem to earn yield and points.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/lstTokenhb.svg',
    coingeckoId: 'lstHYPE',
    platformFee: 0,
    vaultDecimals: 18,
    apy: 4.5,
    referrerId: 23,
    depositsDisabled: !1,
    vaultContract: '0x81e064d0eB539de7c3170EDF38C1A42CBd752A76',
    issuance: '0x2b158D44eEbb03a025F75B79F1d8B3004Ac97737',
    redemption: '0x1eff01e0784ae8d06a17AF29A2300D2A9cdA5440',
    oracle: '0x2b959a9Deb8e62FaaEA1b226F3bbcbcC0Af31560',
    tokenPriceOracle: '0xa8a94Da411425634e3Ed6C331a32ab4fd774aa43',
    depositTokens: [
      {
        displayName: 'WHYPE',
        image: '/assets/icons/tokens/whype.svg',
        address: '0x5555555555555555555555555555555555555555',
        decimals: 18,
      },
      {
        displayName: 'kHYPE',
        image: '/assets/icons/tokens/khype.svg',
        address: '0xfd739d4e423301ce9385c1fb8850539d657c296d',
        decimals: 18,
        depositFee: '0.3%',
      },
    ],
    withdrawTokens: [
      {
        displayName: 'WHYPE',
        image: '/assets/icons/tokens/whype.svg',
        address: '0x5555555555555555555555555555555555555555',
        decimals: 18,
      },
      {
        displayName: 'kHYPE',
        image: '/assets/icons/tokens/khype.svg',
        address: '0xfd739d4e423301ce9385c1fb8850539d657c296d',
        decimals: 18,
      },
    ],
    rewards: [
      {
        image: '/assets/icons/tokens/hyperbeat.svg',
        name: 'Hearts',
        tooltipInfo:
          'Accrued Hearts reflect in the weekly distribution. The breakdown per vault is not publicly disclosed as the Hearts formula is private.',
        link: 'https://hyperbeat.org',
        multiplier: 0,
      },
      {
        image: '/assets/icons/tokens/kinetiq.svg',
        name: 'Kinetiq',
        tooltipInfo: 'Kinetiq points',
        link: 'https://kinetiq.io/',
        multiplier: 0,
      },
      {
        image: '/assets/icons/tokens/hyperlend.svg',
        name: 'Hyperlend',
        tooltipInfo: 'Hyperlend points',
        link: 'https://hyperlend.finance/',
        multiplier: 0,
      },
      {
        image: '/assets/icons/tokens/felix.svg',
        name: 'Felix',
        tooltipInfo: 'Felix points earned from depositing into this vault',
        link: 'https://www.usefelix.xyz/',
        multiplier: 0,
      },
      {
        image: '/assets/icons/tokens/hypurrfi.svg',
        name: 'Hypurrfi',
        tooltipInfo: 'Hypurrfi points',
        link: 'https://www.hypurr.fi/en-us/',
        multiplier: 0,
      },
      {
        image: '/assets/icons/tokens/hyperswap.svg',
        name: 'Hyperswap',
        tooltipInfo:
          'Hyperswap points are no longer earned as their points campaign has finalised. This tab shows your accrued Hyperswap points claimable upon their launch.',
        link: 'https://hyperswap.exchange/',
        multiplier: 0,
      },
    ],
    baseAsset: {
      displayName: 'lstHYPE',
      image: '/assets/icons/tokens/lsthype.svg',
      address: '0x81e064d0eB539de7c3170EDF38C1A42CBd752A76',
      decimals: 18,
    },
    audits: [
      {
        name: 'Hacken 1',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a',
      },
      {
        name: 'Hacken 2',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a',
      },
      {
        name: 'Sherlock',
        link: 'https://audits.sherlock.xyz/contests/332',
      },
    ],
    faq: [
      {
        question: 'What is the Hyperbeat lstHYPE vault?',
        answer:
          'The Hyperbeat LST vault is an automated DeFi strategy for your preferred liquid staked HYPE token (i.e. kHYPE or stHYPE). The vault provides users a simple access point to use their LST in the HyperEVM ecosystem to earn yield and points.',
      },
      {
        question: 'What happens to deposited assets?',
        answer:
          'Deposited assets are deployed into HyperEVM protocols to generate real yield and earn exclusive incentives.',
      },
      {
        question:
          'What is the difference between the lstHYPE vault and hbhYPE vault vault?',
        answer:
          'The lstHYPE vault gives users the ability to automate yield generation on their preferred liquid staking token, for the best risk adjusted yield from HYPE LSTs only. hbHYPE instead accepts only HYPE to generate the best risk adjusted return on HYPE.',
      },
      {
        question: 'Can I withdraw from the Hyperbeat LST vault?',
        answer:
          'Yes, you can withdraw from the Hyperbeat LST vault. However, please note that withdrawals are subject to a processing period and may take up to three working days to complete.',
      },
      {
        question: 'Why do withdrawals take three working days? ',
        answer:
          'Assets are used in on-chain strategies that need time to unwind safely. The three working day withdrawal period helps avoid slippage and ensures efficient exits.',
      },
      {
        question: 'Is the Hyperbeat LST vault audited?',
        answer:
          "Yes, the vault is audited by <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a' target='_blank' rel='noopener noreferrer'>Hacken 1</a>, <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a' target='_blank' rel='noopener noreferrer'>Hacken 2</a> and <a class='underline' href='https://audits.sherlock.xyz/contests/332' target='_blank' rel='noopener noreferrer'>Sherlock</a>.",
      },
      {
        question: 'Will I be charged fees while in the vault?',
        answer:
          'The platform fee is not currently live as the lstHYPE vault is still in its bootstrapping phase.',
      },
      {
        question: 'What are the risks involved?',
        answer:
          'Liquid vaults carry smart contract risks along with varying levels of economic risk. This particular vault engages in liquidity provision, which may lead to impermanent loss.',
      },
      {
        question: 'Who is the strategy manager? ',
        answer:
          "<a class='underline' href='https://mevcapital.com/' target='_blank' rel='noopener noreferrer'>MEV Capital</a> is a risk manager with over $350m in assets under management, specializing in optimizing investment strategies in DeFi under a market neutral mandate.",
      },
    ],
    howItWorks: [
      'Deposit kHYPE, stHYPE or WHYPE',
      'Assets are dynamically managed to provide the best risk-adjusted return on your lstHYPE',
      'Earn yield + rewards from HyperEVM ecosystem',
    ],
    strategyProvider: {
      name: 'MEV Capital',
      link: 'https://mevcapital.com/',
    },
    infrastructureProvider: {
      name: 'Midas',
      link: 'https://midas.app/',
    },
    performanceFee: '20%',
    depositFee: '0.15% for kHYPE',
    withdrawalLockPeriod: '3 working days',
    depositLockPeriod: '0',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          JSON.stringify({
            chain: 'hyper_evm',
            address: '0x81e064d0eB539de7c3170EDF38C1A42CBd752A76',
          }),
        ],
      },
      launchDate: '2025-07-14',
      availableTimeframes: [
        {
          value: 'monthly',
          label: 'Daily',
        },
        {
          value: 'hourly',
          label: 'Hourly',
        },
      ],
    },
    positions: [
      {
        name: 'Hyperbeat',
        position: 'kHYPE/HYPE loop',
        allocation: 10,
      },
      {
        name: 'Hyperlend',
        position: 'Supply kHYPE borrow stables to do basis trade on HYPE',
        allocation: 25,
      },
      {
        name: 'Felix',
        position: 'Supply kHYPE borrow stables to do basis trade on FARTCOIN',
        allocation: 25,
      },
      {
        name: 'Hyperlend',
        position: 'Supply wstHYPE borrow stables to do basis trade on PUMP',
        allocation: 25,
      },
      {
        name: 'Valantis',
        position: 'Hype Valantis LP',
        allocation: 10,
      },
      {
        name: 'IDLE',
        position: 'stHYPE',
        allocation: 5,
      },
    ],
    apyToolTip: 'Target APY',
    liquidityLink:
      'https://app.hyperswap.exchange/#/add/HYPE/0x81e064d0eB539de7c3170EDF38C1A42CBd752A76/100',
  },
  liquidhype: {
    name: 'liquidHYPE',
    provider: 'midas',
    tokenSymbol: 'liquidHYPE',
    description:
      'Automated, non-custodial Defi strategy vault for the best risk-adjusted yield and points on your beHYPE.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/bhype.svg',
    coingeckoId: 'HYPE',
    platformFee: 1,
    vaultDecimals: 18,
    apy: 2.2,
    referrerId: 23,
    depositsDisabled: !1,
    vaultContract: '0x441794D6a8F9A3739F5D4E98a728937b33489D29',
    issuance: '0xF538675D292d8b372712f44eaf306Cc66cF6d8DC',
    redemption: '0x558806a80b42cAB4ED75c74bfB178EDc9087AA32',
    oracle: '0x1CeaB703956e24b18a0AF6b272E0bF3F499aCa0F',
    tokenPriceOracle: '0xa8a94Da411425634e3Ed6C331a32ab4fd774aa43',
    depositTokens: [
      {
        displayName: 'beHYPE',
        image: '/assets/icons/tokens/behype.svg',
        address: '0xd8FC8F0b03eBA61F64D08B0bef69d80916E5DdA9',
        decimals: 18,
      },
      {
        displayName: 'WHYPE',
        image: '/assets/icons/tokens/whype.svg',
        address: '0x5555555555555555555555555555555555555555',
        decimals: 18,
      },
    ],
    withdrawTokens: [
      {
        displayName: 'beHYPE',
        image: '/assets/icons/tokens/behype.svg',
        address: '0xd8FC8F0b03eBA61F64D08B0bef69d80916E5DdA9',
        decimals: 18,
      },
    ],
    rewards: [
      {
        image: '/assets/icons/tokens/hyperbeat.svg',
        name: 'Hearts',
        tooltipInfo:
          'Accrued Hearts reflect in the weekly distribution. The breakdown per vault is not publicly disclosed as the Hearts formula is private.',
        link: 'https://hyperbeat.org',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/etherfi.svg',
        name: 'Etherfi',
        tooltipInfo: 'Points from Etherfi',
        link: 'https://ether.fi',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/hyperlend.svg',
        name: 'Hyperlend',
        tooltipInfo: 'Hyperlend points',
        link: 'https://hyperlend.finance/',
        multiplier: 0,
      },
      {
        image: '/assets/icons/tokens/felix.svg',
        name: 'Felix',
        tooltipInfo: 'Felix points earned from depositing into this vault',
        link: 'https://www.usefelix.xyz/',
        multiplier: 0,
      },
      {
        image: '/assets/icons/tokens/hypurrfi.svg',
        name: 'Hypurrfi',
        tooltipInfo: 'Hypurrfi points',
        link: 'https://www.hypurr.fi/en-us/',
        multiplier: 0,
      },
    ],
    baseAsset: {
      displayName: 'beHYPE',
      image: '/assets/icons/tokens/behype.svg',
      address: '0xd8FC8F0b03eBA61F64D08B0bef69d80916E5DdA9',
      decimals: 18,
    },
    audits: [
      {
        name: 'Hacken 1',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a',
      },
      {
        name: 'Hacken 2',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a',
      },
      {
        name: 'Sherlock',
        link: 'https://audits.sherlock.xyz/contests/332',
      },
    ],
    faq: [
      {
        question: 'What is the liquidHYPE vault?',
        answer:
          'The liquidHYPE vault is an automated DeFi strategy vault that provides users a simple access point to use their beHYPE in the HyperEVM ecosystem. Assets are deployed to generate real yield and earn exclusive incentives from partners.',
      },
      {
        question: 'What happens to deposited assets?',
        answer:
          'Deposited assets are deployed into HyperEVM protocols to generate real yield and earn exclusive incentives.',
      },
      {
        question: 'How do I withdraw my yield earned?',
        answer:
          'Your yield earned is directly derived from; and attributed to the growth in the exchange rate of liquidHYPE. For example: If I my entry point was 1 liquidHYPE = 1.0000 WHYPE and I deposited 100 WHYPE, and now the exchange rate shows 1 liquidHYPE = 1.027293 WHYPE, your yield earned is (100 * 0.027293 = 2.7293 WHYPE ). You can realise this accrued yield by withdrawing it from the vault.',
      },
      {
        question: 'Can I withdraw from the liquidHYPE vault?',
        answer:
          'Yes, you can withdraw from the liquidHYPE vault. There are two withdrawal options available: Instant Redemption and Classic Redemption. Instant Redemption allows for immediate withdrawals when there is sufficient liquidity, but incurs a 0.5% early withdrawal fee. Alternatively, users can select the Classic Redemption option, which processes the withdrawal within 3 working days without slippage or fees.',
      },
      {
        question: 'Why do withdrawals take three working days?',
        answer:
          'Assets are used in on-chain strategies that need time to unwind safely. The three working day withdrawal period helps avoid slippage and ensures efficient exits.',
      },
      {
        question: 'Is the liquidHYPE vault audited?',
        answer:
          "Yes, three times, twice by <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a' target='_blank' rel='noopener noreferrer'>Hacken 1</a>, <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a' target='_blank' rel='noopener noreferrer'>Hacken 2</a> and <a class='underline' href='https://audits.sherlock.xyz/contests/332' target='_blank' rel='noopener noreferrer'>Sherlock</a>.",
      },
      {
        question: 'Will I be charged fees while in the vault?',
        answer: 'No fees will be charged while in the vault.',
      },
      {
        question: 'What are the risks involved?',
        answer:
          'Liquid vaults carry smart contract risks along with varying levels of economic risk. This particular vault engages in liquidity provision, which may lead to impermanent loss.',
      },
    ],
    howItWorks: [
      'Deposit beHYPE or WHYPE',
      'Assets are dynamically managed to provide the best risk-adjusted return on your beHYPE',
      'Earn yield + rewards from HyperEVM ecosystem',
    ],
    strategyProvider: {
      name: 'MEV Capital',
      link: 'https://mevcapital.com/',
    },
    infrastructureProvider: {
      name: 'Midas',
      link: 'https://midas.app/',
    },
    performanceFee: '0%',
    withdrawalLockPeriod: '3 working days',
    depositLockPeriod: '0',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          JSON.stringify({
            chain: 'hyper_evm',
            address: '0x441794D6a8F9A3739F5D4E98a728937b33489D29',
          }),
        ],
      },
      launchDate: '2025-07-16',
      availableTimeframes: [
        {
          value: 'monthly',
          label: 'Daily',
        },
        {
          value: 'hourly',
          label: 'Hourly',
        },
      ],
    },
    positions: [
      {
        name: 'Hyperliquid',
        position: 'HYPE basis trade',
        allocation: 30,
      },
      {
        name: 'Felix',
        position: 'Supply WHYPE',
        allocation: 25,
      },
      {
        name: 'Hyperlend',
        position: 'Supply WHYPE',
        allocation: 25,
      },
      {
        name: 'HyperSwap',
        position: 'HYPE liquidity provision',
        allocation: 10,
      },
      {
        name: 'IDLE',
        position: 'WHYPE',
        allocation: 10,
      },
    ],
    apyToolTip: '3-day trailing APY without accounting for points incentives.',
  },
  wvlp: {
    name: 'Ventuals (HIP3) VLP Vault',
    provider: 'midas',
    tokenSymbol: 'wVLP',
    description:
      'The Ventuals Liquidity Provider (VLP) vault executes market making strategies on Ventuals and receives a portion of trading fees.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/wvlp.svg',
    coingeckoId: 'wVLP',
    platformFee: 0,
    vaultDecimals: 18,
    apy: 20.31,
    referrerId: 23,
    depositsDisabled: !1,
    vaultContract: '0xD66d69c288d9a6FD735d7bE8b2e389970fC4fD42',
    issuance: '0xc800f672EE8693BC0138E513038C84fe2D1B8a78',
    redemption: '0x462B95575cb2D56de9d1aAaAAb452279B058Aa06',
    oracle: '0xA9fFe62E785324cb39cB5E2B3Ef713674391d31F',
    tokenPriceOracle: '0x765FA39C3759408C383C18bb50F70efDcedB26A6',
    depositTokens: [
      {
        displayName: 'USDC',
        image: '/assets/icons/tokens/usdc.svg',
        address: '0xb88339CB7199b77E23DB6E890353E22632Ba630f',
        decimals: 6,
      },
      {
        displayName: 'USDT0',
        image: '/assets/icons/tokens/usdt0.png',
        address: '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb',
        decimals: 6,
      },
    ],
    withdrawTokens: [
      {
        displayName: 'USDT0',
        image: '/assets/icons/tokens/usdt0.png',
        address: '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb',
        decimals: 6,
      },
    ],
    rewards: [
      {
        image: '/assets/icons/tokens/hyperbeat.svg',
        name: 'Hearts',
        tooltipInfo:
          'Accrued Hearts reflect in the weekly distribution. The breakdown per vault is not publicly disclosed as the Hearts formula is private.',
        link: 'https://hyperbeat.org',
        multiplier: 1,
      },
    ],
    baseAsset: {
      displayName: 'wVLP',
      image: '/assets/icons/tokens/wvlp.svg',
      address: '0xD66d69c288d9a6FD735d7bE8b2e389970fC4fD42',
      decimals: 18,
    },
    maxCapacity: 3e7,
    audits: [
      {
        name: 'Hacken 1',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a',
      },
      {
        name: 'Hacken 2',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a',
      },
      {
        name: 'Sherlock',
        link: 'https://audits.sherlock.xyz/contests/332',
      },
    ],
    faq: [
      {
        question: 'What is the Ventuals (HIP3) VLP Vault',
        answer:
          'The Ventuals Liquidity Provider (VLP) vault executes market making strategies on Ventuals and receives a portion of trading fees. ',
      },
      {
        question: 'What is Ventuals?',
        answer:
          "<a class='underline' href='https://ventuals.com/' target='_blank' rel='noopener noreferrer'>Ventuals</a> brings the power of perps to the most innovative private companies in the world, which is a multi-trillion dollar asset class that normal investors have historically been locked out of. On Ventuals, you can:<br/>-Long or short private companies like Cursor, OpenAI, and SpaceX<br/>-Trade with up to 10x leverage<br/>-Deposit stablecoins to provide liquidity and earn fees<br/>Ventuals is built on Hyperliquid's proven perps orderbook infrastructure, using the HIP-3 standard.",
      },
      {
        question: 'Who is the market maker for the VLP vault? ',
        answer:
          'The Ventuals team will be the market maker for the Ventuals VLP vault.',
      },
      {
        question: 'What happens to deposited assets?',
        answer:
          "Deposited assets will be allocated to market-making strategies on Ventuals once HIP-3 is live. Until then, as the HIP-3 launch date is still to be confirmed, assets will be placed in <a class='underline' href='https://app.hyperbeat.org/vaults/usdt' target='_blank' rel='noopener noreferrer'>hbUSDT</a> to generate a competitive yield.",
      },
      {
        question: 'Can I withdraw from the Hyperbeat VLP vault?',
        answer:
          'Yes, withdrawals are subject to a three working days withdrawal period.',
      },
      {
        question: 'Why do withdrawals take three working days? ',
        answer:
          'Assets are used in on-chain strategies that need time to unwind safely. The three working day withdrawal period helps avoid slippage and ensures efficient exits.',
      },
      {
        question: 'Is the Hyperbeat wVLP vault audited?',
        answer:
          "Yes, the vault is audited by <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a' target='_blank' rel='noopener noreferrer'>Hacken 1</a>, <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a' target='_blank' rel='noopener noreferrer'>Hacken 2</a> and <a class='underline' href='https://audits.sherlock.xyz/contests/332' target='_blank' rel='noopener noreferrer'>Sherlock</a>.",
      },
      {
        question: 'Will I be charged fees while in the vault?',
        answer:
          "No fees will be charged on Hyperbeat VLP until HIP-3 goes live. In the meantime, since assets will be held in <a class='underline' href='https://app.hyperbeat.org/vaults/usdt' target='_blank' rel='noopener noreferrer'>hbUSDT</a>, they will be subject to that vault’s fee structure: a 1% management fee and a 20% performance fee. All hbUSDT APYs are shown net of fees, with the 30-day average net APY currently at 14.5%.",
      },
      {
        question: 'What are the risks involved?',
        answer:
          'Liquid vaults carry smart contract risks along with varying levels of economic risk.',
      },
    ],
    howItWorks: [
      'Deposit USDT0',
      'Assets are used to provide liquidity on Ventuals exchange',
      'Earn yield',
    ],
    strategyProvider: {
      name: 'Ventuals',
      link: 'https://ventuals.com/',
    },
    infrastructureProvider: {
      name: 'Midas',
      link: 'https://midas.app/',
    },
    performanceFee: '0%',
    withdrawalLockPeriod: '3 working days',
    depositLockPeriod: '0',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          JSON.stringify({
            chain: 'hyper_evm',
            address: '0xD66d69c288d9a6FD735d7bE8b2e389970fC4fD42',
          }),
        ],
      },
      launchDate: '2025-08-13',
      availableTimeframes: [
        {
          value: 'monthly',
          label: 'Daily',
        },
        {
          value: 'hourly',
          label: 'Hourly',
        },
      ],
    },
    positions: [
      {
        name: 'Hyperbeat',
        position: 'hbUSDT',
        allocation: 100,
      },
    ],
    apyToolTip: '3-day trailing APY without accounting for points incentives.',
    liquidityLink:
      'https://app.hyperswap.exchange/#/add/HYPE/0xD66d69c288d9a6FD735d7bE8b2e389970fC4fD42/3000',
  },
  usdc: {
    name: 'Hyperbeat USDC',
    provider: 'midas',
    tokenSymbol: 'hbUSDC',
    description:
      'The best risk-adjusted return on your USDC, dynamically allocating capital through strategies typically exclusive to institutions now democratised for all.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/hbUSDC.svg',
    coingeckoId: 'USDC',
    platformFee: 1,
    vaultDecimals: 18,
    apy: 10,
    referrerId: 23,
    depositsDisabled: !1,
    vaultContract: '0x057ced81348D57Aad579A672d521d7b4396E8a61',
    issuance: '0xd202CF41a607627cd1A31f650D13599b588eBd1c',
    redemption: '0xBb820D0c85C0B5D1B0dC8C6D3541fbb1AB4C7a60',
    oracle: '0xc82CAd78983436BddfcAf0F21316207D87b87462',
    tokenPriceOracle: '0x4C89968338b75551243C99B452c84a01888282fD',
    depositTokens: [
      {
        displayName: 'USDC',
        image: '/assets/icons/tokens/usdc.svg',
        address: '0xb88339CB7199b77E23DB6E890353E22632Ba630f',
        decimals: 6,
      },
    ],
    withdrawTokens: [
      {
        displayName: 'USDC',
        image: '/assets/icons/tokens/usdc.svg',
        address: '0xb88339CB7199b77E23DB6E890353E22632Ba630f',
        decimals: 6,
      },
    ],
    rewards: [
      {
        image: '/assets/icons/tokens/hyperbeat.svg',
        name: 'Hearts',
        tooltipInfo:
          'Accrued Hearts reflect in the weekly distribution. The breakdown per vault is not publicly disclosed as the Hearts formula is private.',
        link: 'https://hyperbeat.org',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/hypurrfi.svg',
        name: 'Hypurrfi',
        tooltipInfo: 'Hypurrfi points earned from depositing into this vault.',
        link: 'https://www.hypurr.fi/en-us/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/felix.svg',
        name: 'Felix',
        tooltipInfo: 'Felix points earned from depositing into this vault.',
        link: 'https://www.usefelix.xyz/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/theo.svg',
        name: 'Theo',
        tooltipInfo: 'Theo points earned from depositing into this vault.',
        link: 'https://theo.xyz/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/hyperlend.svg',
        name: 'Hyperlend',
        tooltipInfo: 'Hyperlend points',
        link: 'https://hyperlend.finance/',
        multiplier: 0,
      },
    ],
    baseAsset: {
      displayName: 'USDC',
      image: '/assets/icons/tokens/usdc.svg',
      address: '0xb88339CB7199b77E23DB6E890353E22632Ba630f',
      decimals: 18,
    },
    audits: [
      {
        name: 'Hacken 1',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a',
      },
      {
        name: 'Hacken 2',
        link: 'https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a',
      },
      {
        name: 'Sherlock',
        link: 'https://audits.sherlock.xyz/contests/332',
      },
    ],
    faq: [
      {
        question: 'What is the Hyperbeat USDC vault?',
        answer:
          'The Hyperbeat USDC vault is an automated DeFi strategy vault that provides users a simple access point to use their USDC in the Hyperliquid ecosystem. Assets are deployed to generate real yield and earn incentives from partners.',
      },
      {
        question: 'What happens to deposited assets?',
        answer:
          'Deposited assets are deployed into HyperEVM protocols to generate real yield and earn incentives. Assets are also used to run basis-trades on HyperCore via allocations to dnTokens.',
      },
      {
        question: 'Can I withdraw from the Hyperbeat USDC vault?',
        answer:
          'Yes, you can withdraw from the Hyperbeat USDC vault. There are two withdrawal options available: Instant Redemption and Classic Redemption. Instant Redemption allows for immediate withdrawals when there is sufficient liquidity, but incurs a 0.5% early withdrawal fee. Alternatively, users can select the Classic Redemption option, which processes the withdrawal within 3 working days without slippage or fees.',
      },
      {
        question: 'Why do withdrawals take three working days?',
        answer:
          'Assets are used in on-chain strategies that need time to unwind safely. The three working day withdrawal period helps avoid slippage and ensures efficient exits.',
      },
      {
        question: 'Is the Hyperbeat USDC vault audited?',
        answer:
          "Yes, the vault is audited by <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F1wxK6TgqaRsSgt3ixVMx%2FMidas_SC Audit Report_25092023_[SA-1833] - POST REMEDIATION.pdf?alt=media&token=cdcf6533-7366-42db-9d3b-224efac85b9a' target='_blank' rel='noopener noreferrer'>Hacken 1</a>, <a class='underline' href='https://2732961456-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FsPjk0ggBxEJCCnVFFkDR%2Fuploads%2F38N1bo36K8FLriRrPDXb%2FHacken_Midas_[SCA] Midas_Vault_Dec2023_P-2023-076_1_20240118 16_22.pdf?alt=media&token=2c58f6f7-889e-4c64-ac84-35bad59eb51a' target='_blank' rel='noopener noreferrer'>Hacken 2</a> and <a class='underline' href='https://audits.sherlock.xyz/contests/332' target='_blank' rel='noopener noreferrer'>Sherlock</a>.",
      },
      {
        question: 'Will I be charged fees while in the vault?',
        answer:
          'A 20% performance fee is charged, prorated based on how long your funds remain in the vault.',
      },
      {
        question: 'What are the risks involved?',
        answer:
          'Liquid vaults carry smart contract risks along with varying levels of economic risk. This particular vault engages in liquidity provision, which may lead to impermanent loss.',
      },
      {
        question: 'Who is the strategy manager?',
        answer:
          "<a class='underline' href='https://mevcapital.com/' target='_blank' rel='noopener noreferrer'>MEV Capital</a> is a risk manager with over $350m in assets under management, specializing in optimizing investment strategies in DeFi under a market neutral mandate.",
      },
    ],
    howItWorks: [
      'Deposit USDC',
      'Assets are dynamically managed to provide the best risk-adjusted return on your USDC',
      'Earn yield + rewards from HyperEVM ecosystem',
    ],
    strategyProvider: {
      name: 'MEV Capital',
      link: 'https://mevcapital.com/',
    },
    infrastructureProvider: {
      name: 'Midas',
      link: 'https://midas.app/',
    },
    performanceFee: '20%',
    withdrawalLockPeriod: '3 working days',
    depositLockPeriod: '0',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          JSON.stringify({
            chain: 'hyper_evm',
            address: '0x057ced81348D57Aad579A672d521d7b4396E8a61',
          }),
        ],
      },
      launchDate: '2025-09-06',
      availableTimeframes: [
        {
          value: 'monthly',
          label: 'Daily',
        },
        {
          value: 'hourly',
          label: 'Hourly',
        },
      ],
    },
    positions: [
      {
        name: 'Felix',
        position: 'Supply USDC',
        allocation: 30,
      },
      {
        name: 'Hyperlend',
        position: 'Supply USDC',
        allocation: 25,
      },
      {
        name: 'HyperSwap',
        position: 'USDC liquidity provision',
        allocation: 20,
      },
      {
        name: 'Hyperliquid',
        position: 'USDC basis trade',
        allocation: 15,
      },
      {
        name: 'IDLE',
        position: 'USDC',
        allocation: 10,
      },
    ],
    apyToolTip: '3-day trailing APY without accounting for points incentives.',
    liquidityLink:
      'https://app.hyperswap.exchange/#/add/0x0000000000000000000000000000000000000000/0x0000000000000000000000000000000000000000/3000?referral=Hyperbeat',
  },
} as const;
