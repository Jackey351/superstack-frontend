import {
  requestPostHyperliquidTransaction,
  requestSignHyperliquidTransaction,
} from '@/api/signV2';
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
  UserDexAbstractionExchangeParameters,
  CreateVaultParameters,
  UsdSendParameters,
  ApproveBuilderFeeParameters,
  TwapCancelParameters,
} from '@nktkas/hyperliquid';

export class OrderService {
  private isMainnet: boolean;

  constructor(isMainnet: boolean = false) {
    this.isMainnet = isMainnet;
  }

  public async placeOrder(
    args: OrderParameters,
    options: { vaultAddress?: `0x${string}` },
  ) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'order' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  public async placeTWAPOrder(
    args: TwapOrderParameters,
    options: { vaultAddress?: `0x${string}` },
  ) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'twapOrder' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  public async updateLeverage(
    args: UpdateLeverageParameters,
    options: { vaultAddress?: `0x${string}` },
  ) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'updateLeverage' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  public async cancelOrder(
    params: Array<{ coinIndex: number; orderId: number }>,
    options: { vaultAddress?: `0x${string}` },
  ) {
    const args = params.map((param) => ({
      a: param.coinIndex,
      o: param.orderId,
    }));

    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { cancels: args, type: 'cancel' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async twapCancel(
    args: TwapCancelParameters,
    options: { vaultAddress?: `0x${string}` },
  ) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'twapCancel' },
      vaultAddress: options.vaultAddress,
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async createSubAccount(args: CreateSubAccountParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'createSubAccount' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async subAccountModify(args: SubAccountModifyParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'subAccountModify' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async subAccountTransfer(args: SubAccountTransferParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'subAccountTransfer' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async subAccountSpotTransfer(args: SubAccountSpotTransferParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'subAccountSpotTransfer' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async sendAsset(args: SendAssetParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: {
        ...args,
        type: 'sendAsset',
        fromSubAccount: args.fromSubAccount ?? '',
      },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async vaultTransfer(args: VaultTransferParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'vaultTransfer' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async cDeposit(args: CDepositParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'cDeposit' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async tokenDelegate(args: TokenDelegateParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'tokenDelegate' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async cWithdraw(args: CWithdrawParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'cWithdraw' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async spotSend(args: SpotSendParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'spotSend' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async userDexAbstraction(args: UserDexAbstractionExchangeParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'userDexAbstraction' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async createVault(args: CreateVaultParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'createVault' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async usdSend(args: UsdSendParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'usdSend' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }

  async approveBuilderFee(args: ApproveBuilderFeeParameters) {
    const signatureResponse = await requestSignHyperliquidTransaction({
      action: { ...args, type: 'approveBuilderFee' },
      isMainnet: this.isMainnet,
    });
    const res = await requestPostHyperliquidTransaction(
      signatureResponse.data.payload,
    );
    return res;
  }
}
