import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useConnectWalletContext } from './ConnectWalletContext';
import WalletSelector, { EvmWalletType } from './WalletSelector';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

const ConnectWalletDialog = ({
  showConnectButton,
  onConnectSuccess,
}: {
  showConnectButton: boolean;
  onConnectSuccess?:
    | ((payload: { walletType: EvmWalletType; address: string }) => void)
    | undefined;
}) => {
  const t = useTranslations();
  const { isOpen, setIsOpen, handleClose } = useConnectWalletContext();

  return (
    <>
      {showConnectButton && (
        <Button
          className="h-9 rounded-md px-3 py-0 text-[15px] font-medium md:h-8"
          onClick={() => {
            // connect();
            setIsOpen(true);
          }}
        >
          {t('Connect')}
        </Button>
      )}
      <Dialog open={isOpen} onOpenChange={() => handleClose()}>
        <DialogContent
          className="flex w-90 flex-col gap-0 overflow-auto rounded-xl border-white/5 bg-white/5 p-4 backdrop-blur-[50px]"
          overlayclassname="bg-black/25 backdrop-blur-[2px]"
          closeclassname="top-5.5 right-6"
        >
          <DialogHeader>
            <DialogTitle className="text-center text-base font-normal text-slate-50">
              {t('Connect Wallet')}
            </DialogTitle>
          </DialogHeader>
          <div className="pt-[15px]">
            <WalletSelector onConnectSuccess={onConnectSuccess} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ConnectWalletDialog;
