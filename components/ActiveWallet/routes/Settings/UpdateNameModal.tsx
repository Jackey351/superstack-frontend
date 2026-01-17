'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useMisc } from '@/hooks/use-misc';
import { useEffect, useState } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
interface UpdateNameModalProps {
  trigger: React.ReactNode;
}
export default function UpdateNameModal({ trigger }: UpdateNameModalProps) {
  const t = useTranslations();
  const { wallet, walletInfo, currentMainAccount } = useActiveWallet();
  const { setAccountName, mainAccountName } = useMisc();
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // setName(currentMainAccount ?? '');
    setName(mainAccountName ?? '');
  }, [currentMainAccount, walletInfo, mainAccountName]);

  const handleUpdateName = async () => {
    try {
      setIsLoading(true);
      await wallet?.walletAPI?.updateAccountName(
        name.trim(),
        wallet.accountIndex,
      );
      setAccountName(name.trim());
      toast.success(t('account_name_updated_successfully'));
      setIsOpen(false);
    } catch (error) {
      console.error(error);
      toast.error(t('account_name_updated_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2">
        <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
          <DialogTitle className="relative flex w-full items-center justify-center px-5 text-base font-normal">
            {t('Account Name')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 p-4">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('Account name')}
            className="h-[48px] text-sm"
            maxLength={20}
          />
          <Button
            className="h-10 w-full rounded-full"
            onClick={handleUpdateName}
            disabled={isLoading || !name.trim()}
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            {t('Save Changes')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
