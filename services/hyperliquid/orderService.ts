import { requestPostHyperliquidTransaction } from '@/api/signV2';
import {
  OrderParameters,
  UpdateLeverageParameters,
  TwapOrderParameters,
  CreateSubAccountParameters,
  SubAccountModifyParameters,
  SubAccountTransferParameters,
  SubAccountSpotTransferParameters,
  SendAssetParameters,
  VaultTransferParameters,
  CDepositParameters,
  TokenDelegateParameters,
  CWithdrawParameters,
  SpotSendParameters,
  UserDexAbstractionParameters,
  CreateVaultParameters,
  UsdSendParameters,
  ApproveBuilderFeeParameters,
  TwapCancelParameters,
  Withdraw3Parameters,
} from '@nktkas/hyperliquid';
import { WalletClient } from 'superstack-wallet-sdk';
// import { IS_PROD_ENV } from '@/constants';

export class OrderService {
  private isMainnet: boolean;
  private wallet: WalletClient | undefined;

  constructor(isMainnet: boolean = false) {
    this.isMainnet = isMainnet;
  }

  public setWallet(wallet?: WalletClient): void {
    if (!wallet) {
      this.wallet = undefined;
      return;
    }
    this.wallet = wallet;
  }

  public async placeOrder(
    args: OrderParameters,
    options: { vaultAddress?: `0x${string}`; walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.order(args, options);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'order' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  public async placeTWAPOrder(
    args: TwapOrderParameters,
    options: { vaultAddress?: `0x${string}`; walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.twapOrder(args, options);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'twapOrder' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  public async updateLeverage(
    args: UpdateLeverageParameters,
    options: { vaultAddress?: `0x${string}`; walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.updateLeverage(args, options);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'updateLeverage' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  public async cancelOrder(
    params: Array<{ coinIndex: number; orderId: number }>,
    options: { vaultAddress?: `0x${string}`; walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }

    const args = params.map((param) => ({
      a: param.coinIndex,
      o: param.orderId,
    }));

    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.cancel({ cancels: args }, options);
    // }

    const signatureResponse = await this.wallet.exchange({
      action: { cancels: args, type: 'cancel' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async twapCancel(
    args: TwapCancelParameters,
    options: { vaultAddress?: `0x${string}`; walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.twapCancel(args, options);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'twapCancel' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async createSubAccount(
    args: CreateSubAccountParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.createSubAccount(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'createSubAccount' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async subAccountModify(
    args: SubAccountModifyParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.subAccountModify(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'subAccountModify' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async subAccountTransfer(
    args: SubAccountTransferParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.subAccountTransfer(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'subAccountTransfer' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async subAccountSpotTransfer(
    args: SubAccountSpotTransferParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.subAccountSpotTransfer(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'subAccountSpotTransfer' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async sendAsset(
    args: SendAssetParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.sendAsset(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: {
        ...args,
        type: 'sendAsset',
        fromSubAccount: args.fromSubAccount ?? '',
      },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async vaultTransfer(
    args: VaultTransferParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.vaultTransfer(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'vaultTransfer' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async cDeposit(args: CDepositParameters, options: { walletAddress: string }) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.cDeposit(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'cDeposit' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async tokenDelegate(
    args: TokenDelegateParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.tokenDelegate(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'tokenDelegate' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async cWithdraw(
    args: CWithdrawParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.cWithdraw(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'cWithdraw' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async spotSend(args: SpotSendParameters, options: { walletAddress: string }) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.spotSend(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'spotSend' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async userDexAbstraction(
    args: UserDexAbstractionParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.userDexAbstraction(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'userDexAbstraction' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async createVault(
    args: CreateVaultParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.createVault(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'createVault' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async usdSend(args: UsdSendParameters, options: { walletAddress: string }) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.usdSend(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'usdSend' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async approveBuilderFee(
    args: ApproveBuilderFeeParameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.approveBuilderFee(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'approveBuilderFee' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async withdraw3(
    args: Withdraw3Parameters,
    options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.withdraw3(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'withdraw3' },
      isMainnet: this.isMainnet,
      walletAddress: options.walletAddress,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }
}
