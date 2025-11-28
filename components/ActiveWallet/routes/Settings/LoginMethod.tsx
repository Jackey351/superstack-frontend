import {
  LoginType,
  SocialType,
  useActiveWallet as useCliqueWalletActiveWallet,
} from 'superstack-wallet-sdk';
import { useTranslations } from 'next-intl';
import React, { useMemo } from 'react';

const LoginMethod = () => {
  const t = useTranslations();
  const { wallet: cliqueWallet } = useCliqueWalletActiveWallet();

  const socialInfo = useMemo(() => {
    let info = '';
    const socialLinks = cliqueWallet?.social_links as Record<string, string>[];
    if (socialLinks && socialLinks[0]) {
      const key = Object.keys(socialLinks[0])[0] as LoginType;
      switch (key) {
        case 'Phantom':
        case 'Okx':
        case 'MetaMask':
        case 'Rabby':
        case 'Coinbase':
          info =
            key +
            ' ' +
            socialLinks[0][key]?.slice(0, 6) +
            '...' +
            socialLinks[0][key]?.slice(-6);
          break;
        case 'Phone':
        case 'Email':
          info = socialLinks[0][key];
          break;
        default:
          info = '';
      }
    }
    if (!info) {
      const socialInfos = cliqueWallet?.getWallet()?.social_infos;
      if (socialInfos && socialInfos[0]) {
        const key = Object.keys(socialInfos[0])[0] as SocialType;
        switch (key) {
          case 'Google':
          case 'Email':
            info = socialInfos[0][key].email ?? '';
            break;
          case 'Twitter':
            info = socialInfos[0][key].name ?? '';
            break;
          default:
            info = '';
        }
      }
    }
    return info;
  }, [cliqueWallet]);

  return (
    <div className="flex h-14 items-center justify-between px-4">
      <span className="text-[15px] text-slate-50">{t('Login Method')}</span>
      <div className="flex items-center gap-1 text-[15px] text-slate-500">
        <span>{socialInfo}</span>
      </div>
    </div>
  );
};

export default LoginMethod;
