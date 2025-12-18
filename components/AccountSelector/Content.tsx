import { useTranslations } from 'next-intl';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ChevronDown } from 'lucide-react';
import AccountGroup from './components/AccountGroup';
import { useAccountSelector } from './context';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import CreateAccountDialog from './components/CreateAccount';
import { Network, useWallet } from 'superstack-wallet-sdk';
import { Separator } from '../ui/separator';

const AccountSelectorContent = () => {
  const { walletInfo } = useWallet();
  const { accountSelectorOpen, setAccountSelectorOpen, setCreateAccountOpen } =
    useAccountSelector();
  const t = useTranslations();

  return (
    <>
      <Popover open={accountSelectorOpen} onOpenChange={setAccountSelectorOpen}>
        <PopoverTrigger asChild>
          <ChevronDown
            className={`size-4 cursor-pointer transition-colors duration-200 ${
              accountSelectorOpen
                ? 'text-slate-50'
                : 'text-slate-500 hover:text-slate-50'
            }`}
          />
        </PopoverTrigger>
        <PopoverContent
          className="bg-white-100-gradient border-white-200 w-[260px] border p-0 backdrop-blur-[50px]"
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
              .map((w, index) => (
                <div key={w.address}>
                  {index !== 0 && <Separator className="bg-white-200" />}
                  <AccountGroup
                    key={w.address}
                    mainAccountAddress={w.address}
                  />
                </div>
              ))}
            <div className="px-3">
              <Button
                className="mb-3 w-full rounded-full"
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
