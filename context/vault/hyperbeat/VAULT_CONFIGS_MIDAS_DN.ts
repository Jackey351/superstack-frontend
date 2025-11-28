export const VAULT_CONFIGS_MIDAS_DN = {
  dnhype: {
    name: 'dnHYPE',
    provider: 'midas',
    tokenSymbol: 'dnHYPE',
    description:
      'This yield-bearing token represents a pooled delta-neutral position on $HYPE. Earn real yield from funding payments paid by leverage traders on Hyperliquid and yield from the spot leg where applicable. dnTokens are fungible ERC-20 tokens, fully composable with DeFi.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/dnHYPE.svg',
    coingeckoId: 'dnHYPE',
    platformFee: 0,
    vaultDecimals: 18,
    apy: 20.31,
    referrerId: 23,
    depositsDisabled: !1,
    solverEnabled: !0,
    solverContract: '0x5e7eaadb625d0f2b4d7761621d70875baf303f05',
    vaultContract: '0x949a7250Bb55Eb79BC6bCC97fCd1C473DB3e6F29',
    issuance: '0xa4a6b89354E278666fb908CcdB16276AE151ff00',
    redemption: '0xBe61c1A27689c11b63378e84C9bB70A2cd616Fff',
    oracle: '0xEB3459316211aB3e2bfee836B989f50fe08AA469',
    tokenPriceOracle: '0x4e250D83C4D5A3C5e78875AE0c2876E2563A11A5',
    strategistPerpWalletAddress: '0x1Da7920cA7f9ee28D481BC439dccfED09F52a237',
    strategistSpotWalletAddress: '0xCA36897Cd0783a558f46407Cd663d0f46d2f3386',
    strategistIdleWalletAddress: '0x1Da7920cA7f9ee28D481BC439dccfED09F52a237',
    perpToken: 'HYPE',
    spotToken: 'HYPE',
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
    ],
    baseAsset: {
      displayName: 'dnHYPE',
      image: '/assets/icons/tokens/dnHYPE.svg',
      address: '0x949a7250Bb55Eb79BC6bCC97fCd1C473DB3e6F29',
      decimals: 18,
    },
    maxCapacity: 2e7,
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
        question: 'What is a delta‑neutral position?',
        answer:
          'A balanced long-spot and short-perp position, limiting exposure to the price of the asset, isolating yield from funding payments to price movements of assets.',
      },
      {
        question: 'Where does yield come from?',
        answer:
          'This strategy captures yield from perpetual funding payments, paid by long traders on Hyperliquid, yield from spot assets (where applicable) and any additional incentives.',
      },
      {
        question: 'What is the withdrawal period?',
        answer:
          'During the bootstrapping phase withdrawals are processed in 1-3 days. As safeguards taper, withdrawals will process in real-time. A withdrawal closes both spot and perp legs and incurs HL trading, spread, and potential slippage costs. Safe unwinds depend on orderbook liquidity and volatility; aggressive exits can incur execution costs that eat into yield, hence the staged approach. Exiting during calmer funding/spreads can reduce execution drag; occasional positive spreads can slightly improve exit value.',
      },
      {
        question: 'How are fees charged?',
        answer:
          '10% Performance fee, charged only on yield. If the strategy does not earn e.g. when funding is negative, fees are not charged. No hidden fees from execution costs passed on to the user. Hyperbeat applies its referral code automatically for a trading‑fee discount and trading fee rebate.',
      },
      {
        question: 'What are the risks?',
        answer:
          'Market risk is managed through design, monitoring, and active rebalancing to maintain neutrality. However, unexpected events such as sudden volatility spikes, Hyperliquid downtimes, shallow market depth, latency issues, or sharp funding rate reversals can temporarily disrupt the balance between spot and perp positions, reducing or even negating expected yields. APY can swing more than diversified vaults that smooth returns with other yield sources. Funding spikes are short‑lived and compress with inflows; frequent switching compounds spread/fee drag, these tokens are designed for long term yield.',
      },
      {
        question: 'How is risk managed?',
        answer:
          'Through dynamic rebalancing, liquidation avoidance, and real‑time performance monitoring. Several mechanisms are maintained to preserve capital integrity such as a real-time execution engine for dynamic rebalancing, liquidation avoidance, real-time performance monitoring. Users always retain the right to withdraw; strategy flows are directly connected to vault deposits.',
      },
    ],
    howItWorks: [
      'Deposit stablecoins',
      'A delta-neutral position is opened limiting exposure to market fluctuations. Our dedicated execution engine rebalances automatically to maintain neutrality.',
      'Collect yield from funding payments paid by Hyperliquid leverage traders and yield from the spot leg (when yield bearing).',
      'Utilize in defi. All dnTokens are fungible ERC20 tokens, fully composable with DeFi.',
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
    withdrawalLockPeriod: '1 - 3 days',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          JSON.stringify({
            chain: 'hyper_evm',
            address: '0x949a7250Bb55Eb79BC6bCC97fCd1C473DB3e6F29',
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
      'https://app.hyperswap.exchange/#/add/0x8858A307a85982c2B3CB2AcE1720237f2f09c39B/0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb/500',
  },
  dnpump: {
    name: 'dnPUMP',
    provider: 'midas',
    tokenSymbol: 'dnPUMP',
    description:
      'This yield-bearing token represents a pooled delta-neutral position on $PUMP. Earn real yield from funding payments paid by leverage traders on Hyperliquid and yield from the spot leg where applicable. dnTokens are fungible ERC-20 tokens, fully composable with DeFi.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/dnPUMP.svg',
    coingeckoId: 'dnPUMP',
    platformFee: 0,
    vaultDecimals: 18,
    apy: 20.31,
    referrerId: 23,
    depositsDisabled: !1,
    solverEnabled: !0,
    solverContract: '0x5e7eaadb625d0f2b4d7761621d70875baf303f05',
    vaultContract: '0x8858A307a85982c2B3CB2AcE1720237f2f09c39B',
    issuance: '0xaF8FfEDF0e57eE9f6518340b9eb913fFa7dBc66b',
    redemption: '0x9c915C94066fF921264071aCB7D59DB6e0cBf0D7',
    oracle: '0x707e99655f24747cECEB298B3AAF7FA721EC77fC',
    tokenPriceOracle: '0xA7f4553adDce698cB3430A935404c42020caFb02',
    strategistPerpWalletAddress: '0xCA0Eb15d0efF480c15aC9071db8F47aF9b35ce98',
    strategistSpotWalletAddress: '0x975B62b498ed8369F781c2bD2E181EE53612A704',
    strategistIdleWalletAddress: '0xCA0Eb15d0efF480c15aC9071db8F47aF9b35ce98',
    perpToken: 'PUMP',
    spotToken: 'UPUMP',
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
    ],
    baseAsset: {
      displayName: 'dnPUMP',
      image: '/assets/icons/tokens/dnPUMP.svg',
      address: '0x8858A307a85982c2B3CB2AcE1720237f2f09c39B',
      decimals: 18,
    },
    maxCapacity: 1e7,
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
        question: 'What is a delta‑neutral position?',
        answer:
          'A balanced long-spot and short-perp position, limiting exposure to the price of the asset, isolating yield from funding payments to price movements of assets.',
      },
      {
        question: 'Where does yield come from?',
        answer:
          'This strategy captures yield from perpetual funding payments, paid by long traders on Hyperliquid, yield from spot assets (where applicable) and any additional incentives.',
      },
      {
        question: 'What is the withdrawal period?',
        answer:
          'During the bootstrapping phase withdrawals are processed in 1-3 days. As safeguards taper, withdrawals will process in real-time. A withdrawal closes both spot and perp legs and incurs HL trading, spread, and potential slippage costs. Safe unwinds depend on orderbook liquidity and volatility; aggressive exits can incur execution costs that eat into yield, hence the staged approach. Exiting during calmer funding/spreads can reduce execution drag; occasional positive spreads can slightly improve exit value.',
      },
      {
        question: 'How are fees charged?',
        answer:
          '10% Performance fee, charged only on yield. If the strategy does not earn e.g. when funding is negative, fees are not charged. No hidden fees from execution costs passed on to the user. Hyperbeat applies its referral code automatically for a trading‑fee discount and trading fee rebate.',
      },
      {
        question: 'What are the risks?',
        answer:
          'Market risk is managed through design, monitoring, and active rebalancing to maintain neutrality. However, unexpected events such as sudden volatility spikes, Hyperliquid downtimes, shallow market depth, latency issues, or sharp funding rate reversals can temporarily disrupt the balance between spot and perp positions, reducing or even negating expected yields. APY can swing more than diversified vaults that smooth returns with other yield sources. Funding spikes are short‑lived and compress with inflows; frequent switching compounds spread/fee drag, these tokens are designed for long term yield.',
      },
      {
        question: 'How is risk managed?',
        answer:
          'Through dynamic rebalancing, liquidation avoidance, and real‑time performance monitoring. Several mechanisms are maintained to preserve capital integrity such as a real-time execution engine for dynamic rebalancing, liquidation avoidance, real-time performance monitoring. Users always retain the right to withdraw; strategy flows are directly connected to vault deposits.',
      },
    ],
    howItWorks: [
      'Deposit stablecoins',
      'A delta-neutral position is opened limiting exposure to market fluctuations. Our dedicated execution engine rebalances automatically to maintain neutrality.',
      'Collect yield from funding payments paid by Hyperliquid leverage traders and yield from the spot leg (when yield bearing).',
      'Utilize in defi. All dnTokens are fungible ERC20 tokens, fully composable with DeFi.',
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
    withdrawalLockPeriod: '1 - 3 days',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          JSON.stringify({
            chain: 'hyper_evm',
            address: '0x8858A307a85982c2B3CB2AcE1720237f2f09c39B',
          }),
        ],
      },
      launchDate: '2025-09-04',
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
      'https://app.hyperswap.exchange/#/add/0x949a7250Bb55Eb79BC6bCC97fCd1C473DB3e6F29/0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb/500',
  },
} as const;
