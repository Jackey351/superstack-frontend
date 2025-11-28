import { IModalManager, WalletClient, WalletInfo } from 'superstack-wallet-sdk';

export class ModalManager implements IModalManager {
  async showLoginModal(params: {
    client: WalletClient;
    isLoading?: boolean;
    onClose?: () => void;
    onLogin?: (walletInfo: WalletInfo) => void;
    isBackup?: boolean;
  }) {
    console.log('showLoginModal' + (params.isBackup ? 'Backup' : ''));
    dispatchEvent(
      new CustomEvent('showLoginModal' + (params.isBackup ? 'Backup' : ''), {
        detail: params,
      }),
    );
  }

  hideModal(isBackup?: boolean) {
    dispatchEvent(new CustomEvent('hideModal' + (isBackup ? 'Backup' : '')));
  }
}
