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
  ExchangeClient,
  Withdraw3Parameters,
} from '@nktkas/hyperliquid';
import * as clique from 'superstack-wallet-sdk';
import { HttpTransport } from './HttpTransport';
// import { IS_PROD_ENV } from '@/constants';

export class OrderService {
  private isMainnet: boolean;
  private exchangeClient: ExchangeClient | undefined;
  private wallet: clique.WalletClient | undefined;

  constructor(isMainnet: boolean = false) {
    this.isMainnet = isMainnet;
  }

  public setWallet(wallet?: clique.WalletClient): void {
    if (!wallet) {
      this.exchangeClient = undefined;
      return;
    }
    this.wallet = wallet;
    this.exchangeClient = new ExchangeClient({
      wallet: {
        signTypedData: wallet.viemSignerAdapter().signTypedData,
        address: wallet.ethereumAddress! as `0x${string}`,
      },
      transport: new HttpTransport({
        isTestnet: !this.isMainnet,
      }),
    });
  }

  public async placeOrder(
    args: OrderParameters,
    options: { vaultAddress?: `0x${string}` },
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
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  public async placeTWAPOrder(
    args: TwapOrderParameters,
    options: { vaultAddress?: `0x${string}` },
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
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  public async updateLeverage(
    args: UpdateLeverageParameters,
    options: { vaultAddress?: `0x${string}` },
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
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  public async cancelOrder(
    params: Array<{ coinIndex: number; orderId: number }>,
    options: { vaultAddress?: `0x${string}` },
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
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async twapCancel(
    args: TwapCancelParameters,
    options: { vaultAddress?: `0x${string}` },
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
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async createSubAccount(args: CreateSubAccountParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.createSubAccount(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'createSubAccount' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async subAccountModify(args: SubAccountModifyParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.subAccountModify(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'subAccountModify' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async subAccountTransfer(args: SubAccountTransferParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.subAccountTransfer(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'subAccountTransfer' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async subAccountSpotTransfer(args: SubAccountSpotTransferParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.subAccountSpotTransfer(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'subAccountSpotTransfer' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async sendAsset(args: SendAssetParameters) {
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
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async vaultTransfer(args: VaultTransferParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.vaultTransfer(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'vaultTransfer' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async cDeposit(args: CDepositParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.cDeposit(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'cDeposit' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async tokenDelegate(args: TokenDelegateParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.tokenDelegate(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'tokenDelegate' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async cWithdraw(args: CWithdrawParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.cWithdraw(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'cWithdraw' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async spotSend(args: SpotSendParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.spotSend(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'spotSend' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async userDexAbstraction(args: UserDexAbstractionParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.userDexAbstraction(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'userDexAbstraction' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async createVault(args: CreateVaultParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.createVault(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'createVault' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async usdSend(args: UsdSendParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.usdSend(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'usdSend' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async approveBuilderFee(args: ApproveBuilderFeeParameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.approveBuilderFee(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'approveBuilderFee' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }

  async withdraw3(args: Withdraw3Parameters) {
    if (!this.wallet) {
      return;
    }
    // if (IS_PROD_ENV) {
    //   return await this.exchangeClient?.withdraw3(args);
    // }
    const signatureResponse = await this.wallet.exchange({
      action: { ...args, type: 'withdraw3' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.payload,
    );
    return res;
  }
}
