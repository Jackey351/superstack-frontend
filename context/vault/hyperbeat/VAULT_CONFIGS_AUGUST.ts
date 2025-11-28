export const VAULT_CONFIGS_AUGUST = {
  hype: {
    name: 'Hyperbeat Ultra HYPE',
    provider: 'august',
    tokenSymbol: 'hbHYPE',
    description:
      'The best risk-adjusted return on your HYPE, dynamically allocating capital through strategies typically exclusive to institutions now democratised for all.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/hbhype.svg',
    coingeckoId: 'wrapped-hype',
    platformFee: 0,
    apy: 6,
    depositsDisabled: false,
    vaultContract: '0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB',
    oracle: '0xDb924A25BfF353f98B066F692c38C3cFacb3a601',
    tokenPriceOracle: '0xa8a94Da411425634e3Ed6C331a32ab4fd774aa43',
    abi: [
      {
        inputs: [],
        name: 'AccountNotWhitelisted',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AddressBlacklisted',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AmountExceedsAllowance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AmountExceedsSenderBalance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AmountTooLow',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AssetsAmountRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'BalanceCheckFailed',
        type: 'error',
      },
      {
        inputs: [],
        name: 'BurnAmountExceedsBalance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'CannotBlacklistOwner',
        type: 'error',
      },
      {
        inputs: [],
        name: 'CollectorRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'DepositLimitReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'DepositsPaused',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InsufficientAllowance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InsufficientBalance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InsufficientShares',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidAddress',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidDepositLimit',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidExternalAssets',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidHolder',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidMaxSupply',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidOwner',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidPercentage',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidReceiver',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidTimestamp',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidWithdrawalLimit',
        type: 'error',
      },
      {
        inputs: [],
        name: 'LimitRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'MaxAllowedChangeReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'MaxMintReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'MaxSupplyLimitReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'NoSharesForReceiver',
        type: 'error',
      },
      {
        inputs: [],
        name: 'NonZeroAddressRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'NonZeroAmountRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'NothingToProcess',
        type: 'error',
      },
      {
        inputs: [],
        name: 'OperatorOnly',
        type: 'error',
      },
      {
        inputs: [],
        name: 'OwnerOnly',
        type: 'error',
      },
      {
        inputs: [],
        name: 'PoolAlreadyConfigured',
        type: 'error',
      },
      {
        inputs: [],
        name: 'PoolNotConfigured',
        type: 'error',
      },
      {
        inputs: [],
        name: 'PoolOwnerRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'ReentrantCall',
        type: 'error',
      },
      {
        inputs: [],
        name: 'SettlementAccountNotSet',
        type: 'error',
      },
      {
        inputs: [],
        name: 'SharesAmountRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'TooEarly',
        type: 'error',
      },
      {
        inputs: [],
        name: 'TotalAssetsError',
        type: 'error',
      },
      {
        inputs: [],
        name: 'WithdrawalLimitReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'WithdrawalRequestRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'WithdrawalsPaused',
        type: 'error',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'owner',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'spender',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'Approval',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'sender',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'owner',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'Deposit',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'bool',
            name: 'bDepositsPaused',
            type: 'bool',
          },
          {
            indexed: false,
            internalType: 'bool',
            name: 'bWithdrawalsPaused',
            type: 'bool',
          },
        ],
        name: 'DepositWithdrawalStatusChanged',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'address',
            name: 'newFeeCollectorAddr',
            type: 'address',
          },
        ],
        name: 'FeeCollectorUpdated',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'amount',
            type: 'uint256',
          },
        ],
        name: 'FeesCollected',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint8',
            name: 'version',
            type: 'uint8',
          },
        ],
        name: 'Initialized',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'managementFeeAmount',
            type: 'uint256',
          },
        ],
        name: 'ManagementFeeCharged',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'newManagementFeePercent',
            type: 'uint256',
          },
        ],
        name: 'ManagementFeeUpdated',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'newValue',
            type: 'uint256',
          },
        ],
        name: 'MaxChangePercentUpdated',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [],
        name: 'OnAccountConfigured',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'withdrawalAmount',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'address',
            name: 'tokenAddr',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'address',
            name: 'destinationAddr',
            type: 'address',
          },
        ],
        name: 'OnEmergencyWithdraw',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'prevValue',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'newValue',
            type: 'uint256',
          },
        ],
        name: 'OnMaxSupplyChanged',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'address',
            name: 'newAddr',
            type: 'address',
          },
        ],
        name: 'OperatorUpdated',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'previousOwner',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'newOwner',
            type: 'address',
          },
        ],
        name: 'OwnershipTransferred',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'from',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'to',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'Transfer',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'sender',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'receiver',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'owner',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'Withdraw',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'assetsAmount',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'processedOn',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'requestedOn',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'bool',
            name: 'wasBlacklisted',
            type: 'bool',
          },
        ],
        name: 'WithdrawalProcessed',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'address',
            name: 'ownerAddr',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'fee',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
        ],
        name: 'WithdrawalRequested',
        type: 'event',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'addToBlacklist',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address[]',
            name: 'arr',
            type: 'address[]',
          },
        ],
        name: 'addWhitelistedSubaccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'ownerAddr',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'spenderAddr',
            type: 'address',
          },
        ],
        name: 'allowance',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'spender',
            type: 'address',
          },
          {
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'approve',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'asset',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'assetsUpdatedOn',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'balanceOf',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'chargeManagementFee',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
        ],
        name: 'claim',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'collectFees',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newLagDuration',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxDepositAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxWithdrawalAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxTokenSupply',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newManagementFeePercent',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxChangePercent',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'newUnderlyingAsset',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'newFeesCollectorAddr',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'newScheduledCallerAddress',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'newOperatorAddress',
            type: 'address',
          },
        ],
        name: 'configure',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'convertToAssets',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        name: 'convertToShares',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'decimals',
        outputs: [
          {
            internalType: 'uint8',
            name: '',
            type: 'uint8',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiver',
            type: 'address',
          },
        ],
        name: 'deposit',
        outputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'amount',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'subAccountAddr',
            type: 'address',
          },
        ],
        name: 'depositToSubaccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'depositsPaused',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'contract IERC20',
            name: 'token',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'destinationAddr',
            type: 'address',
          },
        ],
        name: 'emergencyWithdraw',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'externalAssets',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'feesCollector',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'feesTimestamp',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
        ],
        name: 'getBurnableAmountByReceiver',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'externalAssetsAmount',
            type: 'uint256',
          },
        ],
        name: 'getChangePercentage',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
        ],
        name: 'getClaimableAmountByReceiver',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'getInitializedVersion',
        outputs: [
          {
            internalType: 'uint8',
            name: '',
            type: 'uint8',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'getMaxAllowedChange',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
        ],
        name: 'getRequirementByDate',
        outputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
        ],
        name: 'getScheduledTransactionsByDate',
        outputs: [
          {
            internalType: 'uint256',
            name: 'totalTransactions',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'executionEpoch',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'getWithdrawalEpoch',
        outputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'claimableEpoch',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'globalLiabilityAssets',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'globalLiabilityShares',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'newOwner',
            type: 'address',
          },
          {
            internalType: 'uint8',
            name: 'erc20Decimals',
            type: 'uint8',
          },
          {
            internalType: 'string',
            name: 'erc20Symbol',
            type: 'string',
          },
          {
            internalType: 'string',
            name: 'erc20Name',
            type: 'string',
          },
        ],
        name: 'initialize',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'isBlacklisted',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'lagDuration',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'managementFeePercent',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'maxChangePercent',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'maxDeposit',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'maxDepositAmount',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'maxMint',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'holderAddr',
            type: 'address',
          },
        ],
        name: 'maxRedeem',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'maxSupply',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'holderAddr',
            type: 'address',
          },
        ],
        name: 'maxWithdraw',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'maxWithdrawalAmount',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiver',
            type: 'address',
          },
        ],
        name: 'mint',
        outputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'name',
        outputs: [
          {
            internalType: 'string',
            name: '',
            type: 'string',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'operator',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'owner',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'bool',
            name: 'bPauseDeposits',
            type: 'bool',
          },
          {
            internalType: 'bool',
            name: 'bPauseWithdrawals',
            type: 'bool',
          },
        ],
        name: 'pauseDepositsAndWithdrawals',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        name: 'previewDeposit',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'previewMint',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'previewRedeem',
        outputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        name: 'previewWithdraw',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'maxLimit',
            type: 'uint256',
          },
        ],
        name: 'processAllClaimsByDate',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'redeem',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'pure',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'removeFromBlacklist',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address[]',
            name: 'arr',
            type: 'address[]',
          },
        ],
        name: 'removeWhitelistedSubaccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'holderAddr',
            type: 'address',
          },
        ],
        name: 'requestRedeem',
        outputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'claimableEpoch',
            type: 'uint256',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'scheduledCallerAddress',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'settlementAccount',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'symbol',
        outputs: [
          {
            internalType: 'string',
            name: '',
            type: 'string',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'totalAssets',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'totalCollectableFees',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'totalSupply',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'totalWhitelistedSubAccounts',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'to',
            type: 'address',
          },
          {
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'transfer',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'from',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'to',
            type: 'address',
          },
          {
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'transferFrom',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'newOwner',
            type: 'address',
          },
        ],
        name: 'transferOwnership',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'newFeeCollectorAddr',
            type: 'address',
          },
        ],
        name: 'updateFeeCollector',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newMaxDepositAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxWithdrawalAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxTokenSupply',
            type: 'uint256',
          },
        ],
        name: 'updateIssuanceLimits',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newManagementFeePercent',
            type: 'uint256',
          },
        ],
        name: 'updateManagementFee',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newValue',
            type: 'uint256',
          },
        ],
        name: 'updateMaxChangePercent',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'updateOperator',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'updateSettlementAccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newDuration',
            type: 'uint256',
          },
        ],
        name: 'updateTimelockDuration',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'externalAssetsAmount',
            type: 'uint256',
          },
        ],
        name: 'updateTotalAssets',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newWithdrawalFee',
            type: 'uint256',
          },
        ],
        name: 'updateWithdrawalFee',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'whitelistedSubAccounts',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'withdraw',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'pure',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'amount',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'subAccountAddr',
            type: 'address',
          },
        ],
        name: 'withdrawFromSubaccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'withdrawalFee',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'withdrawalsPaused',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
    ],
    depositTokens: [
      {
        displayName: 'WHYPE',
        image: '/assets/images/vaults/hyperevm.png',
        address: '0x5555555555555555555555555555555555555555',
        decimals: 18,
      },
    ],
    withdrawTokens: [
      {
        displayName: 'WHYPE',
        image: '/assets/images/vaults/hyperevm.png',
        address: '0x5555555555555555555555555555555555555555',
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
        image: '/assets/icons/tokens/hyperlend.svg',
        name: 'Hyperlend',
        tooltipInfo: 'Hyperlend points earned from depositing into this vault',
        link: 'https://hyperlend.finance/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/hypurrfi.svg',
        name: 'Hypurrfi',
        tooltipInfo: 'Hypurrfi points earned from depositing into this vault',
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
        image: '/assets/icons/tokens/silhouette.svg',
        name: 'Silhouette',
        tooltipInfo: 'Silhouette points earned from depositing into this vault',
        link: 'https://silhouette.exchange/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/upshift.svg',
        name: 'Upshift',
        tooltipInfo: 'Upshift points earned from depositing into this vault',
        link: 'https://upshift.finance/',
        multiplier: 5,
      },
      {
        image: '/assets/icons/tokens/felix.svg',
        name: 'Felix',
        tooltipInfo: 'Felix points earned from depositing into this vault',
        link: 'https://www.usefelix.xyz/',
        multiplier: 1,
      },
    ],
    baseAsset: {
      displayName: 'WHYPE',
      image: '/assets/icons/tokens/hype.svg',
      address: '0x5555555555555555555555555555555555555555',
      decimals: 18,
    },
    vaultDecimals: 18,
    audits: [
      {
        name: 'Zelic',
        link: 'https://content.gitbook.com/content/LaS0wfc7geC7DaOTDEn7/blobs/3UeT78zGv53RD0ugoPeg/22.03.18%20-%20Fractal%20Final%20Report.pdf',
      },
      {
        name: 'Sigma Prime',
        link: 'https://2798104377-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FLaS0wfc7geC7DaOTDEn7%2Fuploads%2FsHxOMBpM7X3DSqcRNG82%2F24.08.09%20-%20SigmaPrime%20-%20Audit%20Report.pdf?alt=media&token=5ebfa56d-9b3f-4e6f-9ec0-037b8d8af1b4',
      },
      {
        name: 'ChainSecurity',
        link: 'https://2798104377-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FLaS0wfc7geC7DaOTDEn7%2Fuploads%2Fgf7igXLiz7gpv0FctQW8%2F25.01.21%20-%20ChainSecurity%20Audit.pdf?alt=media&token=c696298c-e3e8-49a2-baf5-745a99c62eac',
      },
    ],
    faq: [
      {
        question: 'What is the Hyperbeat Ultra HYPE vault?',
        answer:
          'The Hyperbeat Ultra HYPE vault is an automated DeFi strategy vault that provides users a simple access point to use their HYPE in the HyperEVM ecosystem. Assets are deployed to generate real yield and earn exclusive incentives from partners.',
      },
      {
        question: 'What happens to deposited assets?',
        answer:
          'Deposited assets are deployed into HyperEVM protocols to generate real yield and earn exclusive incentives.',
      },
      {
        question: 'Can I withdraw from the Hyperbeat Ultra HYPE vault?',
        answer:
          'Yes, you can withdraw from the hbHYPE vault. However, please note that withdrawals are subject to a processing period and may take up to three working days to complete.',
      },
      {
        question: 'Is the Hyperbeat Ultra HYPE vault audited?',
        answer:
          'Yes, the vault is audited by <a href="https://content.gitbook.com/content/LaS0wfc7geC7DaOTDEn7/blobs/3UeT78zGv53RD0ugoPeg/22.03.18%20-%20Fractal%20Final%20Report.pdf" target="_blank" rel="noopener noreferrer" class="text-primary underline">Zelic</a>, <a href="https://2798104377-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FLaS0wfc7geC7DaOTDEn7%2Fuploads%2FsHxOMBpM7X3DSqcRNG82%2F24.08.09%20-%20SigmaPrime%20-%20Audit%20Report.pdf?alt=media&token=5ebfa56d-9b3f-4e6f-9ec0-037b8d8af1b4" target="_blank" rel="noopener noreferrer" class="text-primary underline">Sigma Prime</a> and <a href="https://2798104377-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FLaS0wfc7geC7DaOTDEn7%2Fuploads%2Fgf7igXLiz7gpv0FctQW8%2F25.01.21%20-%20ChainSecurity%20Audit.pdf?alt=media&token=c696298c-e3e8-49a2-baf5-745a99c62eac" target="_blank" rel="noopener noreferrer" class="text-primary underline">ChainSecurity</a>.',
      },
      {
        question: 'What are the risks involved?',
        answer:
          'Liquid vaults carry smart contract risks along with varying levels of economic risk. This particular vault engages in liquidity provision, which may lead to impermanent loss.',
      },
      {
        question: 'Why withdrawals take up to 3 working days?',
        answer:
          'Assets are used in on-chain strategies that need time to unwind safely. The three working day withdrawal period helps avoid slippage and ensures efficient exits.',
      },
    ],
    howItWorks: [
      'Deposit WHYPE',
      'Assets are dynamically managed to provide the best risk-adjusted return on your HYPE',
      'Earn yield + rewards from HyperEVM ecosystem',
      'Withdrawals can be requested one hour after depositing. Claims are processed once daily, and assets are sent directly to your wallet address. Please note that withdrawals may take up to three days to be fully completed',
    ],
    strategyProvider: {
      name: 'Edge UltraYield',
      link: 'https://edgecapital.xyz',
    },
    infrastructureProvider: {
      name: 'Upshift',
      link: 'https://upshift.finance/',
    },
    performanceFee: '15%',
    withdrawalLockPeriod: '3 working days',
    depositLockPeriod: '1 hour',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          '{"chain":"hyper_evm","address":"0x96c6cbb6251ee1c257b2162ca0f39aa5fa44b1fb"}',
        ],
      },
      launchDate: '2025-04-11',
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
        name: 'Idle',
        position: 'Cash',
        allocation: 30.41,
      },
      {
        name: 'Kinetiq',
        position: 'PT-vkHYPE',
        allocation: 16.89,
      },
      {
        name: 'Arkis',
        position: 'HYPE Lending',
        allocation: 14.74,
      },
      {
        name: 'Hyperlend',
        position: 'loop PT-kHYPE/WHYPE',
        allocation: 10.89,
      },
      {
        name: 'Hyperlend',
        position: 'Leveraged loop wstHype/WHYPE',
        allocation: 6.21,
      },
      {
        name: 'Hyperbeat',
        position: 'PT-beHYPE',
        allocation: 5.68,
      },
      {
        name: 'HypurrFi',
        position: 'Supply wstHYPE and WHYPE',
        allocation: 4.78,
      },
      {
        name: 'Kinetiq',
        position: 'kHYPE',
        allocation: 3.9,
      },
      {
        name: 'HyperSwap',
        position: 'supply stHYPE and WHYPE',
        allocation: 2.91,
      },
      {
        name: 'Hyperliquid',
        position: 'Basis trade HYPE',
        allocation: 2.38,
      },
      {
        name: 'Hyperbeat',
        position: 'supply lstHYPE',
        allocation: 1.2,
      },
    ],
    liquidityLink:
      'https://app.hyperswap.exchange/#/add/0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB/0x5555555555555555555555555555555555555555/100',
  },
  ubtc: {
    name: 'Hyperbeat Ultra UBTC',
    provider: 'august',
    tokenSymbol: 'hbBTC',
    description:
      'The Hyperbeat Ultra UBTC vault is an automated DeFi strategy vault that provides users a simple access point to use their UBTC in the HyperEVM ecosystem. Assets are deployed to generate real yield and earn exclusive incentives from partners.',
    chain: 'hyperevm',
    chainId: 999,
    icon: '/assets/images/vaults/hbBTC.svg',
    coingeckoId: 'unit-bitcoin',
    platformFee: 0,
    apy: 2.5,
    depositsDisabled: false,
    vaultContract: '0xc061d38903b99aC12713B550C2CB44B221674F94',
    oracle: '0x9ED559c2Ad1562aE8e919691A84A3320f547B248',
    tokenPriceOracle: '0x3587a73AA02519335A8a6053a97657BECe0bC2Cc',
    abi: [
      {
        inputs: [],
        name: 'AccountNotWhitelisted',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AddressBlacklisted',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AmountExceedsAllowance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AmountExceedsSenderBalance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AmountTooLow',
        type: 'error',
      },
      {
        inputs: [],
        name: 'AssetsAmountRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'BalanceCheckFailed',
        type: 'error',
      },
      {
        inputs: [],
        name: 'BurnAmountExceedsBalance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'CannotBlacklistOwner',
        type: 'error',
      },
      {
        inputs: [],
        name: 'CollectorRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'DepositLimitReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'DepositsPaused',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InsufficientAllowance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InsufficientBalance',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InsufficientShares',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidAddress',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidDepositLimit',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidExternalAssets',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidHolder',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidMaxSupply',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidOwner',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidPercentage',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidReceiver',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidTimestamp',
        type: 'error',
      },
      {
        inputs: [],
        name: 'InvalidWithdrawalLimit',
        type: 'error',
      },
      {
        inputs: [],
        name: 'LimitRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'MaxAllowedChangeReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'MaxMintReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'MaxSupplyLimitReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'NoSharesForReceiver',
        type: 'error',
      },
      {
        inputs: [],
        name: 'NonZeroAddressRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'NonZeroAmountRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'NothingToProcess',
        type: 'error',
      },
      {
        inputs: [],
        name: 'OperatorOnly',
        type: 'error',
      },
      {
        inputs: [],
        name: 'OwnerOnly',
        type: 'error',
      },
      {
        inputs: [],
        name: 'PoolAlreadyConfigured',
        type: 'error',
      },
      {
        inputs: [],
        name: 'PoolNotConfigured',
        type: 'error',
      },
      {
        inputs: [],
        name: 'PoolOwnerRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'ReentrantCall',
        type: 'error',
      },
      {
        inputs: [],
        name: 'SettlementAccountNotSet',
        type: 'error',
      },
      {
        inputs: [],
        name: 'SharesAmountRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'TooEarly',
        type: 'error',
      },
      {
        inputs: [],
        name: 'TotalAssetsError',
        type: 'error',
      },
      {
        inputs: [],
        name: 'WithdrawalLimitReached',
        type: 'error',
      },
      {
        inputs: [],
        name: 'WithdrawalRequestRequired',
        type: 'error',
      },
      {
        inputs: [],
        name: 'WithdrawalsPaused',
        type: 'error',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'owner',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'spender',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'Approval',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'sender',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'owner',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'Deposit',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'bool',
            name: 'bDepositsPaused',
            type: 'bool',
          },
          {
            indexed: false,
            internalType: 'bool',
            name: 'bWithdrawalsPaused',
            type: 'bool',
          },
        ],
        name: 'DepositWithdrawalStatusChanged',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'address',
            name: 'newFeeCollectorAddr',
            type: 'address',
          },
        ],
        name: 'FeeCollectorUpdated',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'amount',
            type: 'uint256',
          },
        ],
        name: 'FeesCollected',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint8',
            name: 'version',
            type: 'uint8',
          },
        ],
        name: 'Initialized',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'managementFeeAmount',
            type: 'uint256',
          },
        ],
        name: 'ManagementFeeCharged',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'newManagementFeePercent',
            type: 'uint256',
          },
        ],
        name: 'ManagementFeeUpdated',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'newValue',
            type: 'uint256',
          },
        ],
        name: 'MaxChangePercentUpdated',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [],
        name: 'OnAccountConfigured',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'withdrawalAmount',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'address',
            name: 'tokenAddr',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'address',
            name: 'destinationAddr',
            type: 'address',
          },
        ],
        name: 'OnEmergencyWithdraw',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'prevValue',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'newValue',
            type: 'uint256',
          },
        ],
        name: 'OnMaxSupplyChanged',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'address',
            name: 'newAddr',
            type: 'address',
          },
        ],
        name: 'OperatorUpdated',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'previousOwner',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'newOwner',
            type: 'address',
          },
        ],
        name: 'OwnershipTransferred',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'from',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'to',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'Transfer',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: true,
            internalType: 'address',
            name: 'sender',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'receiver',
            type: 'address',
          },
          {
            indexed: true,
            internalType: 'address',
            name: 'owner',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'Withdraw',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'uint256',
            name: 'assetsAmount',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'processedOn',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'requestedOn',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'bool',
            name: 'wasBlacklisted',
            type: 'bool',
          },
        ],
        name: 'WithdrawalProcessed',
        type: 'event',
      },
      {
        anonymous: false,
        inputs: [
          {
            indexed: false,
            internalType: 'address',
            name: 'ownerAddr',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'fee',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            indexed: false,
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
        ],
        name: 'WithdrawalRequested',
        type: 'event',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'addToBlacklist',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address[]',
            name: 'arr',
            type: 'address[]',
          },
        ],
        name: 'addWhitelistedSubaccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'ownerAddr',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'spenderAddr',
            type: 'address',
          },
        ],
        name: 'allowance',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'spender',
            type: 'address',
          },
          {
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'approve',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'asset',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'assetsUpdatedOn',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'balanceOf',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'chargeManagementFee',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
        ],
        name: 'claim',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'collectFees',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newLagDuration',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxDepositAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxWithdrawalAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxTokenSupply',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newManagementFeePercent',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxChangePercent',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'newUnderlyingAsset',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'newFeesCollectorAddr',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'newScheduledCallerAddress',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'newOperatorAddress',
            type: 'address',
          },
        ],
        name: 'configure',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'convertToAssets',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        name: 'convertToShares',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'decimals',
        outputs: [
          {
            internalType: 'uint8',
            name: '',
            type: 'uint8',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiver',
            type: 'address',
          },
        ],
        name: 'deposit',
        outputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'amount',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'subAccountAddr',
            type: 'address',
          },
        ],
        name: 'depositToSubaccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'depositsPaused',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'contract IERC20',
            name: 'token',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'destinationAddr',
            type: 'address',
          },
        ],
        name: 'emergencyWithdraw',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'externalAssets',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'feesCollector',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'feesTimestamp',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
        ],
        name: 'getBurnableAmountByReceiver',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'externalAssetsAmount',
            type: 'uint256',
          },
        ],
        name: 'getChangePercentage',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
        ],
        name: 'getClaimableAmountByReceiver',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'getInitializedVersion',
        outputs: [
          {
            internalType: 'uint8',
            name: '',
            type: 'uint8',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'getMaxAllowedChange',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
        ],
        name: 'getRequirementByDate',
        outputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
        ],
        name: 'getScheduledTransactionsByDate',
        outputs: [
          {
            internalType: 'uint256',
            name: 'totalTransactions',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'executionEpoch',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'getWithdrawalEpoch',
        outputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'claimableEpoch',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'globalLiabilityAssets',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'globalLiabilityShares',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'newOwner',
            type: 'address',
          },
          {
            internalType: 'uint8',
            name: 'erc20Decimals',
            type: 'uint8',
          },
          {
            internalType: 'string',
            name: 'erc20Symbol',
            type: 'string',
          },
          {
            internalType: 'string',
            name: 'erc20Name',
            type: 'string',
          },
        ],
        name: 'initialize',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'isBlacklisted',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'lagDuration',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'managementFeePercent',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'maxChangePercent',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'maxDeposit',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'maxDepositAmount',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'maxMint',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'holderAddr',
            type: 'address',
          },
        ],
        name: 'maxRedeem',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'maxSupply',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'holderAddr',
            type: 'address',
          },
        ],
        name: 'maxWithdraw',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'maxWithdrawalAmount',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiver',
            type: 'address',
          },
        ],
        name: 'mint',
        outputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'name',
        outputs: [
          {
            internalType: 'string',
            name: '',
            type: 'string',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'operator',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'owner',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'bool',
            name: 'bPauseDeposits',
            type: 'bool',
          },
          {
            internalType: 'bool',
            name: 'bPauseWithdrawals',
            type: 'bool',
          },
        ],
        name: 'pauseDepositsAndWithdrawals',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        name: 'previewDeposit',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'previewMint',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
        ],
        name: 'previewRedeem',
        outputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
        ],
        name: 'previewWithdraw',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'year',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'month',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'day',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'maxLimit',
            type: 'uint256',
          },
        ],
        name: 'processAllClaimsByDate',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'redeem',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'pure',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'removeFromBlacklist',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address[]',
            name: 'arr',
            type: 'address[]',
          },
        ],
        name: 'removeWhitelistedSubaccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'shares',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'receiverAddr',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'holderAddr',
            type: 'address',
          },
        ],
        name: 'requestRedeem',
        outputs: [
          {
            internalType: 'uint256',
            name: 'assets',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'claimableEpoch',
            type: 'uint256',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'scheduledCallerAddress',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'settlementAccount',
        outputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'symbol',
        outputs: [
          {
            internalType: 'string',
            name: '',
            type: 'string',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'totalAssets',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'totalCollectableFees',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'totalSupply',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'totalWhitelistedSubAccounts',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'to',
            type: 'address',
          },
          {
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'transfer',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'from',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'to',
            type: 'address',
          },
          {
            internalType: 'uint256',
            name: 'value',
            type: 'uint256',
          },
        ],
        name: 'transferFrom',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'newOwner',
            type: 'address',
          },
        ],
        name: 'transferOwnership',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'newFeeCollectorAddr',
            type: 'address',
          },
        ],
        name: 'updateFeeCollector',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newMaxDepositAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxWithdrawalAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'newMaxTokenSupply',
            type: 'uint256',
          },
        ],
        name: 'updateIssuanceLimits',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newManagementFeePercent',
            type: 'uint256',
          },
        ],
        name: 'updateManagementFee',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newValue',
            type: 'uint256',
          },
        ],
        name: 'updateMaxChangePercent',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'updateOperator',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: 'addr',
            type: 'address',
          },
        ],
        name: 'updateSettlementAccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newDuration',
            type: 'uint256',
          },
        ],
        name: 'updateTimelockDuration',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'externalAssetsAmount',
            type: 'uint256',
          },
        ],
        name: 'updateTotalAssets',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'newWithdrawalFee',
            type: 'uint256',
          },
        ],
        name: 'updateWithdrawalFee',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'whitelistedSubAccounts',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
          {
            internalType: 'address',
            name: '',
            type: 'address',
          },
        ],
        name: 'withdraw',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'pure',
        type: 'function',
      },
      {
        inputs: [
          {
            internalType: 'uint256',
            name: 'amount',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'subAccountAddr',
            type: 'address',
          },
        ],
        name: 'withdrawFromSubaccount',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
      },
      {
        inputs: [],
        name: 'withdrawalFee',
        outputs: [
          {
            internalType: 'uint256',
            name: '',
            type: 'uint256',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
      {
        inputs: [],
        name: 'withdrawalsPaused',
        outputs: [
          {
            internalType: 'bool',
            name: '',
            type: 'bool',
          },
        ],
        stateMutability: 'view',
        type: 'function',
      },
    ],
    depositTokens: [
      {
        displayName: 'UBTC',
        image: '/assets/images/vaults/bitcoin.svg',
        address: '0x9FDBdA0A5e284c32744D2f17Ee5c74B284993463',
        decimals: 8,
      },
    ],
    withdrawTokens: [
      {
        displayName: 'UBTC',
        image: '/assets/images/vaults/bitcoin.svg',
        address: '0x9FDBdA0A5e284c32744D2f17Ee5c74B284993463',
        decimals: 8,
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
        image: '/assets/icons/tokens/hyperlend.svg',
        name: 'Hyperlend',
        tooltipInfo: 'Hyperlend points earned from depositing into this vault',
        link: 'https://hyperlend.finance/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/hypurrfi.svg',
        name: 'Hypurrfi',
        tooltipInfo: 'Hypurrfi points earned from depositing into this vault',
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
        image: '/assets/icons/tokens/silhouette.svg',
        name: 'Silhouette',
        tooltipInfo: 'Silhouette points earned from depositing into this vault',
        link: 'https://silhouette.exchange/',
        multiplier: 1,
      },
      {
        image: '/assets/icons/tokens/upshift.svg',
        name: 'Upshift',
        tooltipInfo: 'Upshift points earned from depositing into this vault',
        link: 'https://upshift.finance/',
        multiplier: 5,
      },
      {
        image: '/assets/icons/tokens/felix.svg',
        name: 'Felix',
        tooltipInfo: 'Felix points earned from depositing into this vault',
        link: 'https://www.usefelix.xyz/',
        multiplier: 1,
      },
    ],
    baseAsset: {
      displayName: 'UBTC',
      image: '/assets/icons/tokens/bitcoin.svg',
      address: '0x9FDBdA0A5e284c32744D2f17Ee5c74B284993463',
      decimals: 8,
    },
    vaultDecimals: 8,
    audits: [
      {
        name: 'Zelic',
        link: 'https://content.gitbook.com/content/LaS0wfc7geC7DaOTDEn7/blobs/3UeT78zGv53RD0ugoPeg/22.03.18%20-%20Fractal%20Final%20Report.pdf',
      },
      {
        name: 'Sigma Prime',
        link: 'https://2798104377-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FLaS0wfc7geC7DaOTDEn7%2Fuploads%2FsHxOMBpM7X3DSqcRNG82%2F24.08.09%20-%20SigmaPrime%20-%20Audit%20Report.pdf?alt=media&token=5ebfa56d-9b3f-4e6f-9ec0-037b8d8af1b4',
      },
      {
        name: 'ChainSecurity',
        link: 'https://2798104377-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FLaS0wfc7geC7DaOTDEn7%2Fuploads%2Fgf7igXLiz7gpv0FctQW8%2F25.01.21%20-%20ChainSecurity%20Audit.pdf?alt=media&token=c696298c-e3e8-49a2-baf5-745a99c62eac',
      },
    ],
    faq: [
      {
        question: 'What is the Hyperbeat Ultra UBTC vault?',
        answer:
          'The Hyperbeat Ultra UBTC vault is an automated DeFi strategy vault that provides users a simple access point to use their UBTC in the HyperEVM ecosystem. Assets are deployed to generate real yield and earn exclusive incentives from partners.',
      },
      {
        question: 'What happens to deposited assets?',
        answer:
          'Deposited assets are deployed into HyperEVM protocols to generate real yield and earn exclusive incentives.',
      },
      {
        question: 'Can I withdraw from the Hyperbeat Ultra UBTC vault?',
        answer:
          'Yes, you can withdraw from the hbBTC vault. However, please note that withdrawals are subject to a processing period and may take up to three working days to complete.',
      },
      {
        question: 'Is the Hyperbeat Ultra UBTC vault audited?',
        answer:
          'Yes, the vault is audited by <a href="https://content.gitbook.com/content/LaS0wfc7geC7DaOTDEn7/blobs/3UeT78zGv53RD0ugoPeg/22.03.18%20-%20Fractal%20Final%20Report.pdf" target="_blank" rel="noopener noreferrer" class="text-primary underline">Zelic</a>, <a href="https://2798104377-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FLaS0wfc7geC7DaOTDEn7%2Fuploads%2FsHxOMBpM7X3DSqcRNG82%2F24.08.09%20-%20SigmaPrime%20-%20Audit%20Report.pdf?alt=media&token=5ebfa56d-9b3f-4e6f-9ec0-037b8d8af1b4" target="_blank" rel="noopener noreferrer" class="text-primary underline">Sigma Prime</a> and <a href="https://2798104377-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FLaS0wfc7geC7DaOTDEn7%2Fuploads%2Fgf7igXLiz7gpv0FctQW8%2F25.01.21%20-%20ChainSecurity%20Audit.pdf?alt=media&token=c696298c-e3e8-49a2-baf5-745a99c62eac" target="_blank" rel="noopener noreferrer" class="text-primary underline">ChainSecurity</a>.',
      },
      {
        question: 'What are the risks involved?',
        answer:
          'Liquid vaults carry smart contract risks along with varying levels of economic risk. This particular vault engages in liquidity provision, which may lead to impermanent loss.',
      },
      {
        question: 'Who is the strategy manager?',
        answer:
          "<a href='https://edgecapital.xyz' target='_blank' rel='noopener noreferrer' class='text-primary underline'>UltraYield</a> (part of the Edge Capital Group)</a> is a team of experienced strategy curators focused on market-neutral trades. The team has an extensive track record in crypto spanning from 2020, on top of years in TradFi achieving double digit APY in USD terms. The selected trades are undergoing an extensive DD with picking the best ones with relevant risk/return profile. The list of opportunities is constantly updated with any directional exposure being completely hedged.",
      },
      {
        question: 'Does hbBTC have directional exposure to UBTC?',
        answer:
          'Yes, the vault maintains directional exposure to UBTC while earning yield in various strategies.',
      },
      {
        question: 'Why withdrawals take up to 3 working days?',
        answer:
          'Assets are used in on-chain strategies that need time to unwind safely. The three working day withdrawal period helps avoid slippage and ensures efficient exits.',
      },
    ],
    howItWorks: [
      'Deposit UBTC',
      'Assets are dynamically managed to provide the best risk-adjusted return on your UBTC',
      'Earn yield + rewards from HyperEVM ecosystem',
      'Withdrawals can be requested one hour after depositing. Claims are processed once daily, and assets are sent directly to your wallet address. Please note that withdrawals may take up to three days to be fully completed',
    ],
    strategyProvider: {
      name: 'Edge UltraYield',
      link: 'https://edgecapital.xyz',
    },
    infrastructureProvider: {
      name: 'Upshift',
      link: 'https://upshift.finance/',
    },
    performanceFee: '15%',
    withdrawalLockPeriod: '3 working days',
    depositLockPeriod: '1 hour',
    performanceChartConfig: {
      tvlApiEndpoint: '/api/parsec/tvl',
      tvlApiBaseParams: {
        names: ['token_supply'],
        argss: [
          '{"chain":"hyper_evm","address":"0xc061d38903b99aC12713B550C2CB44B221674F94"}',
        ],
      },
      launchDate: '2025-04-28',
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
        name: 'Hypurrfi',
        position: 'Supply UBTC',
        allocation: 54.1,
      },
      {
        name: 'Arkis',
        position: 'UBTC Lending',
        allocation: 31.18,
      },
      {
        name: 'Pendle',
        position: 'PT-vkHYPE',
        allocation: 13.73,
      },
      {
        name: 'IDLE',
        position: 'Cash',
        allocation: 0.7,
      },
      {
        name: 'Hyperlend',
        position: 'Supply UBTC',
        allocation: 0.29,
      },
    ],
    liquidityLink:
      'https://app.hyperswap.exchange/#/add/0xc061d38903b99aC12713B550C2CB44B221674F94/0x9FDBdA0A5e284c32744D2f17Ee5c74B284993463/3000?referral=Hyperbeat',
  },
} as const;
