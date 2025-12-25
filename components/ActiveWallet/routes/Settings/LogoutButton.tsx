import { Button } from '@/components/ui/button';
import { useActiveWallet } from '@/context/wallet';
import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
import { useTranslations } from 'next-intl';
import { LogOut } from 'lucide-react';
import { useCallback } from 'react';

const LogoutButton = () => {
  const t = useTranslations();
  const { disconnect } = useActiveWallet();
  const { publicKey, disconnect: disconnectSolana } = useSolanaWallet();

  const handleDisconnect = useCallback(() => {
    disconnect();
    if (publicKey) {
      disconnectSolana();
    }
    window.dispatchEvent(new Event('wallet-disconnected'));
    localStorage.removeItem('userId');
  }, [disconnect, disconnectSolana, publicKey]);

  return (
    <div className="flex h-14 items-center justify-between px-4">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 h-11 w-8 w-full rounded-full bg-red-100/10 px-2 text-slate-400 hover:bg-red-100/15"
        onClick={handleDisconnect}
      >
        <LogOut className="size-3.5 text-red-100" />
        <span className="text-[15px] text-red-100">{t('Logout')}</span>
      </Button>
    </div>
  );
};

export default LogoutButton;
