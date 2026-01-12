import { LoginType } from 'superstack-wallet-sdk';
import { useTranslations } from 'next-intl';
import React, { useEffect, useMemo, useState } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { ChevronRight } from 'lucide-react';
import IconCloseCircle from '@/public/wallet/close.svg';
import ConnectEmail from './ConnectEmail';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import ConnectPhoneNumber from './ConnectPhoneNumber';
import { useBindAccountContext } from '../../context/BindAccountProvider';
import { useNavigate } from 'react-router';

enum ConnectType {
  Email,
  Phone,
}

const LoginMethod = () => {
  const t = useTranslations();
  const { walletInfo } = useActiveWallet();
  const [isEmailClose, setIsEmailClose] = useState(false);
  const [isPhoneNumberClose, setIsPhoneNumberClose] = useState(false);
  const [connectType, setConnectType] = useState(ConnectType.Email);
  const { isOpen, setIsOpen, isEmailVerify, isPhoneVerify } =
    useBindAccountContext();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const res = walletInfo?.social_links.find(
      (item) => Object.keys(item)[0] === 'Email',
    );
    if (res) {
      setEmail(Object.values(res)[0]);
    } else {
      const res = walletInfo?.social_links.find(
        (item) => Object.keys(item)[0] === 'GoogleAccountEmail',
      );
      if (res) {
        setEmail(Object.values(res)[0]);
      }
    }
  }, [walletInfo?.social_links]);

  useEffect(() => {
    const emailRes = walletInfo?.social_links.find(
      (item) => Object.keys(item)[0] === 'Email',
    );

    const phoneRes = walletInfo?.social_links.find(
      (item) => Object.keys(item)[0] === 'Phone',
    );

    if (emailRes) {
      setEmail(Object.values(emailRes)[0]);
    }

    if (phoneRes) {
      setPhone(Object.values(phoneRes)[0]);
    }
  }, [walletInfo?.social_links]);

  const walletCount = useMemo(() => {
    const socialLinks = walletInfo?.social_links as Record<string, string>[];
    if (!socialLinks) {
      return;
    }
    const array1: string[] = [];
    socialLinks.forEach((item) => {
      array1.push(Object.keys(item)[0]);
    });

    let count = 0;
    const array2 = ['Phantom', 'Okx', 'MetaMask', 'Rabby', 'Coinbase'];
    [...new Set(array1)].forEach((item) => {
      if (array2.includes(item)) {
        count++;
      }
    });
    if (count > 1) {
      return `+${count - 1}`;
    }
  }, [walletInfo?.social_links]);

  const socialInfo = useMemo(() => {
    let info = '';
    const socialLinks = walletInfo?.social_links as Record<string, string>[];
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
    // if (!info) {
    //   const socialInfos = walletInfo?.social_infos;
    //   if (socialInfos && socialInfos[0]) {
    //     const key = Object.keys(socialInfos[0])[0] as SocialType;
    //     switch (key) {
    //       case 'Google':
    //         info = socialInfos[0][key].email ?? '';
    //         break;
    //       case 'Twitter':
    //         info = socialInfos[0][key].name ?? '';
    //         break;
    //       default:
    //         info = '';
    //     }
    //   }
    // }
    return info;
  }, [walletInfo]);

  const handleEmailClose = () => {
    setIsEmailClose(true);
  };

  const handlePhoneNumberClose = () => {
    setIsPhoneNumberClose(true);
  };

  return (
    <div>
      <div
        className="hover:bg-white-200 flex h-14 cursor-pointer items-center justify-between px-4 transition-colors duration-200"
        onClick={() => {
          navigate('/wallet-list');
        }}
      >
        <span className="text-[15px] text-slate-50">{t('Wallet')}</span>
        <div className="flex items-center gap-1 text-[15px] text-slate-500">
          <span>
            {socialInfo} {walletCount}
          </span>
          <span className="pb-0.5">
            <ChevronRight className="size-4" />
          </span>
        </div>
      </div>
      <div className="flex h-14 items-center justify-between px-4">
        <span className="text-[15px] text-slate-50">{t('Email')}</span>
        <div className="flex gap-3">
          {isEmailClose || !email ? (
            <div
              onClick={() => {
                setIsOpen(true);
                setConnectType(ConnectType.Email);
              }}
              className="border-brand-primary/4 bg-brand-primary/10 hover:bg-brand-primary/15 text-brand-primary cursor-pointer rounded-[100px] border px-3 py-1 text-sm transition-colors duration-200"
            >
              {t('Connect')}
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1 text-[15px] text-slate-500">
                <span>{email}</span>
              </div>
              <IconCloseCircle
                className="cursor-pointer"
                onClick={handleEmailClose}
              />
            </>
          )}
        </div>
      </div>
      <div className="flex h-14 items-center justify-between px-4">
        <span className="text-[15px] text-slate-50">{t('Phone Number')}</span>
        <div className="flex items-center gap-1 text-[15px] text-slate-500">
          {isPhoneNumberClose || !phone ? (
            <div
              onClick={() => {
                setIsOpen(true);
                setConnectType(ConnectType.Phone);
              }}
              className="border-brand-primary/4 bg-brand-primary/10 hover:bg-brand-primary/15 text-brand-primary cursor-pointer rounded-[100px] border px-3 py-1 text-sm transition-colors duration-200"
            >
              {t('Connect')}
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1 text-[15px] text-slate-500">
                <span>{phone}</span>
              </div>
              <IconCloseCircle
                className="cursor-pointer"
                onClick={handlePhoneNumberClose}
              />
            </>
          )}
        </div>
      </div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          className="bg-white-100-gradient border-white-200 h-auto w-full gap-0 rounded-2xl p-0 backdrop-blur-[50px] md:w-[360px]"
          overlayclassname="bg-black/25 backdrop-blur-[2px]"
          closeclassname="top-5 right-5"
        >
          {!(isEmailVerify || isPhoneVerify) && (
            <DialogHeader>
              <DialogTitle className="border-b border-[#FFFFFF0D] py-4 text-center text-base font-normal text-slate-50">
                {t(
                  connectType === ConnectType.Email
                    ? 'Connect Email'
                    : 'Connect Phone Number',
                )}
              </DialogTitle>
            </DialogHeader>
          )}
          {connectType === ConnectType.Email ? (
            <ConnectEmail />
          ) : (
            <ConnectPhoneNumber />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LoginMethod;
