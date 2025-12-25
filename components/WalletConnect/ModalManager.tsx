import { IModalManager, WalletClient, WalletInfo } from 'superstack-wallet-sdk';

export class ModalManager implements IModalManager {
  async showLoginModal(params: {
    client: WalletClient;
    isLoading?: boolean;
    onClose?: () => void;
    onLogin?: (walletInfo: WalletInfo) => void;
  }) {
    setTimeout(() => {
      dispatchEvent(new CustomEvent('showLoginModal', { detail: params }));
    }, 0);
  }

  hideModal() {
    dispatchEvent(new CustomEvent('hideModal'));
  }
}
