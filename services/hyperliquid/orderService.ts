import {
  fetchHyperliquidWithdrawAllowance,
  requestSignCrossMarginHyperliquidTransaction,
} from '@/api/crossMargin';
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
import BigNumber from 'bignumber.js';

export class OrderService {
  private isMainnet: boolean;
  private wallet: WalletClient | undefined;
  private currentMainAccount: string | undefined;
  private isUnifiedMode: boolean = false;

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

  public setCurrentMainAccount(currentMainAccount?: string): void {
    if (!currentMainAccount) {
      this.currentMainAccount = undefined;
      return;
    }
    this.currentMainAccount = currentMainAccount;
  }

  public setIsUnifiedMode(isUnifiedMode: boolean): void {
    this.isUnifiedMode = isUnifiedMode;
  }

  public async placeOrder(
    args: OrderParameters,
    _options: { vaultAddress?: `0x${string}`; walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const params = {
      action: { ...args, type: 'order' },
      userId: this.wallet.walletInfo?.id,
      vaultAddress: _options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { vaultAddress?: `0x${string}`; walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const params = {
      action: { ...args, type: 'twapOrder' },
      userId: this.wallet.walletInfo?.id,
      vaultAddress: _options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { vaultAddress?: `0x${string}`; walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const params = {
      action: { ...args, type: 'updateLeverage' },
      userId: this.wallet.walletInfo?.id,
      vaultAddress: _options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { vaultAddress?: `0x${string}`; walletAddress: string },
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
      vaultAddress: _options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { vaultAddress?: `0x${string}`; walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'twapCancel' },
      userId: this.wallet.walletInfo?.id,
      vaultAddress: _options.vaultAddress,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    console.log({ _options });
    const payload = {
      action: { ...args, type: 'createSubAccount' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'subAccountModify' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'subAccountTransfer' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'subAccountSpotTransfer' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    args: SendAssetParameters & { asset: string },
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }

    await this.checkHyperliquidWithdrawAllowance({
      asset: args.asset,
      amount: args.amount,
      isSpot: args.sourceDex === 'spot',
    });

    const payload = {
      action: {
        ...args,
        type: 'sendAsset',
        fromSubAccount: args.fromSubAccount ?? '',
      },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'vaultTransfer' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'cDeposit' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'tokenDelegate' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'cWithdraw' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    args: SpotSendParameters & { asset: string },
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }

    await this.checkHyperliquidWithdrawAllowance({
      asset: args.asset,
      amount: args.amount,
      isSpot: true,
    });

    const payload = {
      action: { ...args, type: 'spotSend' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'userDexAbstraction' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'createVault' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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

  async usdSend(args: UsdSendParameters, _options: { walletAddress: string }) {
    if (!this.wallet) {
      return;
    }

    await this.checkHyperliquidWithdrawAllowance({
      asset: 'USDC',
      amount: args.amount,
      isSpot: false,
    });

    const payload = {
      action: { ...args, type: 'usdSend' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'approveBuilderFee' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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
    _options: { walletAddress: string },
  ) {
    if (!this.wallet) {
      return;
    }
    const payload = {
      action: { ...args, type: 'withdraw3' },
      userId: this.wallet.walletInfo?.id,
      isMainnet: this.isMainnet,
      walletAddress: this.findEthereumMainAddress(),
    };
    let signaturePayload: ExchangeResponse;
    if (this.isUnifiedMode) {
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

  async checkHyperliquidWithdrawAllowance({
    asset,
    amount,
    isSpot,
  }: {
    asset: string;
    amount: string | number;
    isSpot: boolean;
  }) {
    if (!this.wallet || !this.isUnifiedMode) {
      return;
    }

    const allowanceRes = await fetchHyperliquidWithdrawAllowance({
      userId: this.wallet.walletInfo?.id ?? '',
      address: this.findEthereumMainAddress(),
      asset,
      isSpot,
    });

    if (BigNumber(amount).isGreaterThan(allowanceRes?.allowance)) {
      throw new Error('Exceed Maximum Limit');
    }
  }

  findEthereumMainAddress() {
    return this.currentMainAccount ?? '';
    // const wallet = this.wallet?.walletInfo?.wallets.find(
    //   (item) => item.address === address,
    // );
    // if (
    //   wallet?.wallet_set.startsWith('Secondary-') ||
    //   wallet?.wallet_set === 'Main'
    // ) {
    //   return address;
    // }

    // return (
    //   this.wallet?.walletInfo?.wallets.find(
    //     (item) =>
    //       item.network === Network.Ethereum &&
    //       item.wallet_set === 'Main' &&
    //       item.is_enabled,
    //   )?.address ?? ''
    // );
  }
}
