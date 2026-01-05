import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useTranslations } from 'next-intl';
import AccountName from './AccountName';
import LoginMethod from './LoginMethod';
import ExportPrivateKey from './ExportPrivateKey';
import HyperliquidEnv from './HyperliquidEnv';
import HyperliquidFaucet from './HyperliquidFaucet';
import LogoutButton from './LogoutButton';
import { UserId } from './UserId';
import SubAccountName from './SubAccountName';
import OpenOnMarketsPage from './OpenOnMarketsPage';
import { BindAccountProvider } from '../../context/BindAccountProvider';

export default function Settings() {
  const t = useTranslations();
  const navigate = useNavigate();

  return (
    <div className="flex w-full flex-1 flex-col gap-4 overflow-hidden py-5">
      <div className="relative mx-4 flex items-center justify-center">
        <div onClick={() => navigate('/')} className="absolute left-0">
          <ArrowLeft className="size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
        </div>
        {t('Settings')}
      </div>

      <div className="flex flex-col">
        <div className="pl-4 text-sm text-slate-500">{t('General')}</div>
        <AccountName />
        <SubAccountName />
        <UserId />
        <OpenOnMarketsPage />
        <ExportPrivateKey />
        <div className="pt-4 pl-4 text-sm text-slate-500">
          {t('Login Method')}
        </div>
        <BindAccountProvider>
          <LoginMethod />
        </BindAccountProvider>
        <HyperliquidEnv />
        <HyperliquidFaucet />
        <LogoutButton />
      </div>
    </div>
  );
}
