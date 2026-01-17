import { requestSignCrossMarginHyperliquidTransaction } from '@/api/crossMargin';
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
import { ExchangeResponse, WalletClient } from 'superstack-wallet-sdk';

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
    options: {
      vaultAddress?: `0x${string}`;
      mainAddressForSigner: string;
      isUnifiedMode: boolean;
    },
  ) {
    if (!this.wallet) {
      return;
    }
    const params = {
      action: { ...args, type: 'order' },
      userId: this.wallet.walletInfo?.id,
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(params);
    } else {
      signaturePayload = await this.wallet.exchange(params);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  public async placeTWAPOrder(
    args: TwapOrderParameters,
    options: {
      vaultAddress?: `0x${string}`;
      mainAddressForSigner: string;
      isUnifiedMode: boolean;
    },
  ) {
    if (!this.wallet) {
      return;
    }
    const params = {
      action: { ...args, type: 'twapOrder' },
      userId: this.wallet.walletInfo?.id,
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(params);
    } else {
      signaturePayload = await this.wallet.exchange(params);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  public async updateLeverage(
    args: UpdateLeverageParameters,
    options: {
      vaultAddress?: `0x${string}`;
      mainAddressForSigner: string;
      isUnifiedMode: boolean;
    },
  ) {
    if (!this.wallet) {
      return;
    }
    const params = {
      action: { ...args, type: 'updateLeverage' },
      userId: this.wallet.walletInfo?.id,
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(params);
    } else {
      signaturePayload = await this.wallet.exchange(params);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  public async cancelOrder(
    params: Array<{ coinIndex: number; orderId: number }>,
    options: {
      vaultAddress?: `0x${string}`;
      mainAddressForSigner: string;
      isUnifiedMode: boolean;
    },
  ) {
    if (!this.wallet) {
      return;
    }

    const args = params.map((param) => ({
      a: param.coinIndex,
      o: param.orderId,
    }));

    const payload = {
      action: { cancels: args, type: 'cancel' },
      userId: this.wallet.walletInfo?.id,
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async twapCancel(
    args: TwapCancelParameters,
    options: {
      vaultAddress?: `0x${string}`;
      mainAddressForSigner: string;
      isUnifiedMode: boolean;
    },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'twapCancel' },
      userId: this.wallet.walletInfo?.id,
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async createSubAccount(
    args: CreateSubAccountParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'createSubAccount' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      console.log({ payload });
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async subAccountModify(
    args: SubAccountModifyParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'subAccountModify' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async subAccountTransfer(
    args: SubAccountTransferParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'subAccountTransfer' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async subAccountSpotTransfer(
    args: SubAccountSpotTransferParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'subAccountSpotTransfer' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async sendAsset(
    args: SendAssetParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }

    const payload = {
      action: {
        ...args,
        type: 'sendAsset',
        fromSubAccount: args.fromSubAccount ?? '',
      },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async vaultTransfer(
    args: VaultTransferParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'vaultTransfer' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async cDeposit(
    args: CDepositParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'cDeposit' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async tokenDelegate(
    args: TokenDelegateParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'tokenDelegate' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async cWithdraw(
    args: CWithdrawParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'cWithdraw' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async spotSend(
    args: SpotSendParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }

    const payload = {
      action: { ...args, type: 'spotSend' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async userDexAbstraction(
    args: UserDexAbstractionParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'userDexAbstraction' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async createVault(
    args: CreateVaultParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'createVault' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async usdSend(
    args: UsdSendParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }

    const payload = {
      action: { ...args, type: 'usdSend' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async approveBuilderFee(
    args: ApproveBuilderFeeParameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'approveBuilderFee' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }

  async withdraw3(
    args: Withdraw3Parameters,
    options: { mainAddressForSigner: string; isUnifiedMode: boolean },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'withdraw3' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: options.mainAddressForSigner,
    };
    let signaturePayload: ExchangeResponse;
    if (options.isUnifiedMode) {
      signaturePayload =
        await requestSignCrossMarginHyperliquidTransaction(payload);
    } else {
      signaturePayload = await this.wallet.exchange(payload);
    }
    const res = await requestPostHyperliquidTransaction(
      signaturePayload.payload,
    );
    return res;
  }
}
