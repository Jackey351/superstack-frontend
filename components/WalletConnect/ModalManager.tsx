import { IModalManager, WalletClient, WalletInfo } from 'superstack-wallet-sdk';

export class ModalManager implements IModalManager {
  async showLoginModal(params: {
    client: WalletClient;
    isLoading?: boolean;
    onClose?: () => void;
    onLogin?: (walletInfo: WalletInfo) => void;
  }) {
    console.log('showLoginModal');
    dispatchEvent(new CustomEvent('showLoginModal', { detail: params }));
  }

  hideModal() {
    dispatchEvent(new CustomEvent('hideModal'));
  }
}
