import { useTranslations } from 'next-intl';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import AccountGroup from './components/AccountGroup';
import { useAccountSelector } from './context';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import CreateAccountDialog from './components/CreateAccount';
import { Network } from 'superstack-wallet-sdk';
import { FC } from 'react';
import { useActiveWallet } from '@/context/wallet';

const AccountSelectorContent: FC<{
  trigger: React.ReactNode;
}> = ({ trigger }) => {
  const { walletInfo } = useActiveWallet();
  const { accountSelectorOpen, setAccountSelectorOpen, setCreateAccountOpen } =
    useAccountSelector();
  const t = useTranslations();

  return (
    <>
      <Popover open={accountSelectorOpen} onOpenChange={setAccountSelectorOpen}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent
          className="bg-white-100-gradient border-white-200 w-[260px] translate-x-2 overflow-hidden rounded-xl border p-0 backdrop-blur-[50px]"
          align="center"
          sideOffset={9}
        >
          <div className="flex w-full flex-col text-sm">
            {walletInfo?.wallets
              .filter(
                (w) =>
                  w.network === Network.Ethereum &&
                  (w.wallet_set === 'Main' ||
                    w.wallet_set.startsWith('Secondary-')) &&
                  w.is_enabled,
              )
              .map((w) => (
                <div key={w.address}>
                  <AccountGroup
                    key={w.address}
                    mainAccountAddress={w.address}
                  />
                </div>
              ))}
            <div className="px-3 pt-1">
              <Button
                className="mb-3 w-full rounded-full focus-visible:!ring-0"
                variant="blue"
                onClick={() => {
                  setAccountSelectorOpen(false);
                  setCreateAccountOpen(true);
                }}
              >
                <Plus className="size-4" />
                {t('Create Account')}
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      <CreateAccountDialog />
    </>
  );
};

export default AccountSelectorContent;
