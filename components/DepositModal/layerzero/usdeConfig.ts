export const hypercore = {
  eid: 30367,
  token: {
    chainKey: 'hypercore',
    address: '0x2e6d84f2d7ca82e6581e03523e4389f7' as `0x${string}`,
    decimals: 8,
    name: 'USDe',
    symbol: 'USDe',
  },
  coreIndex: 235,
  composer: {
    address: '0xFB67615BFF54078322E758eFbeb5Db27fdF873D8' as `0x${string}`,
  },
  options: {
    receive: {
      gas: 0,
    },
    compose: {
      gas: 17e4,
    },
  },
};

export const oftAddress =
  '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34' as `0x${string}`;

export const chainConfig = {
  ethereum: {
    eid: 30101,
    oftProxy: {
      address: '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34',
    },
    token: {
      chainKey: 'ethereum',
      symbol: 'USDe',
      address: '0x4c9EDD5852cd905f086C759E8383e09bff1E68B3',
      decimals: 18,
    },
  },
  arbitrum: {
    eid: 30110,
    token: {
      chainKey: 'arbitrum',
      symbol: 'USDe',
      address: '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34',
      decimals: 18,
    },
  },
  base: {
    eid: 30184,
    token: {
      chainKey: 'base',
      symbol: 'USDe',
      address: '0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34',
      decimals: 18,
    },
  },
};
