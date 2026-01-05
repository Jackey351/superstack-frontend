import { useTranslations } from 'next-intl';
import React, { useMemo, useState } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { ArrowLeft } from 'lucide-react';
import IconCloseCircle from '@/public/wallet/close.svg';
import { useNavigate } from 'react-router';
import { useLoginWallets } from '@/components/WalletConnect/useLoginWallets';
import { LoginType } from 'superstack-wallet-sdk';
import { formatAddress } from '@/lib/utils';

const WalletList = () => {
  const t = useTranslations();
  const { walletInfo } = useActiveWallet();
  const navigate = useNavigate();

  const { walletOptions } = useLoginWallets();

  const walletMap = useMemo(() => {
    const walletMap = {};
    walletOptions.map((wallet) => {
      const res = walletInfo?.social_links.find(
        (item) => Object.keys(item)[0] === wallet.name,
      );
      if (res) {
        // Assign value dynamically, avoid typing issues
        (walletMap as Record<string, string>)[wallet.name] = Object.values(
          res,
        )[0] as string;
      }
    });
    return walletMap;
  }, [walletInfo?.social_links, walletOptions]);

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div>
      <div className="relative mb-2 flex h-15 w-full items-center justify-center gap-2">
        <div onClick={() => handleBack()} className="absolute left-5">
          <ArrowLeft className="size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
        </div>
        <span>{t('Wallets')}</span>
      </div>
      {walletOptions.map((option, index) => (
        <div
          className="flex h-14 items-center justify-between px-4"
          key={index}
        >
          <WalletItem option={option} walletMap={walletMap} />
        </div>
      ))}
    </div>
  );
};

const WalletItem = ({
  option,
  walletMap,
}: {
  option: {
    name: string;
    label: string;
    icon: React.JSX.Element;
    uninstalled: boolean;
  };
  walletMap: Record<string, string>;
}) => {
  const t = useTranslations();
  const [isClose, setIsClose] = useState(false);
  const { handleWalletConnect } = useLoginWallets(true, () => {
    setIsClose(false);
  });

  const handleClose = () => {
    setIsClose(true);
  };

  return (
    <>
      <span className="flex items-center gap-2 text-[15px] text-slate-50">
        {option.icon} {option.name}
      </span>
      <div className="flex gap-3">
        {isClose || !walletMap[option.name] ? (
          <div
            onClick={async () => {
              handleWalletConnect(option.name as LoginType);
            }}
            className="cursor-pointer rounded-[100px] border border-[#0092FF0A] bg-[#0092FF1A] px-3 py-1 text-[#0092FF]"
          >
            {t('Connect')}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1 text-[15px] text-slate-500">
              <span>{formatAddress(walletMap[option.name], 4, 4)}</span>
            </div>
            <IconCloseCircle className="cursor-pointer" onClick={handleClose} />
          </>
        )}
      </div>
    </>
  );
};
export default WalletList;
