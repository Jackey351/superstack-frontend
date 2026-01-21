import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import React, { useMemo, useState, useRef } from 'react';
import IconCopy from '@/public/content_copy.svg';
import CopyIcon from '@/components/CopyIcon';
import { useIsMobile } from '@/hooks/use-mobile';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import { useActiveWallet } from '@/context/wallet';
import { useActiveWalletContext } from '@/components/ActiveWallet/context';

const AccountName = () => {
  const { wallet } = useActiveWallet();
  const isMobile = useIsMobile();
  const { drawerAnimationEnded } = useActiveWalletContext();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout>(null);

  const addressList = useMemo(() => {
    const list = [
      {
        address: wallet?.ethereumAddress ?? '',
        chain: 'HyperCore',
        icon: <HyperliquidIcon className="size-4" />,
      },
      // {
      //   address: wallet?.solanaAddress ?? '',
      //   chain: 'Solana',
      //   icon: <SolIcon className="size-4" />,
      // },
    ].filter(Boolean) as {
      address: string;
      chain: string;
      icon: React.ReactNode;
    }[];
    return list;
  }, [wallet]);

  const handleMouseEnter = () => {
    if (!drawerAnimationEnded) return;
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setIsPopoverOpen(true);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setIsPopoverOpen(false);
    }, 150);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isMobile) {
      setIsPopoverOpen(!isPopoverOpen);
    } else {
      e.preventDefault();
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!isMobile && !open) {
      return;
    }
    setIsPopoverOpen(open);
  };

  return (
    <Popover open={isPopoverOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <IconCopy
          className={`size-4 cursor-pointer transition-colors duration-200 ${
            isPopoverOpen
              ? 'text-slate-50'
              : 'text-slate-500 hover:text-slate-50'
          }`}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
        />
      </PopoverTrigger>
      <PopoverContent
        className="bg-white-100-gradient border-white-200 w-[240px] border p-3 backdrop-blur-[50px]"
        align="center"
        alignOffset={-14}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex w-full flex-col gap-3">
          {addressList.map((i) => (
            <div
              key={i.address}
              className="flex w-full items-center justify-between gap-2 text-sm"
            >
              <div className="flex items-center gap-2">
                {i.icon}
                <span className="text-sm font-normal">{i.chain}</span>
              </div>
              <div className="group ml-auto flex items-center gap-2 text-sm text-slate-400">
                <CopyIcon
                  value={i.address ?? ''}
                  displayText={`${i.address?.slice(0, 4)}...${i.address?.slice(-4)}`}
                  textClassName="text-slate-500 transition-colors group-hover:text-slate-50"
                  className="text-slate-500 transition-colors group-hover:text-slate-50"
                  toastMessage={`${i.address?.slice(0, 6)}...${i.address?.slice(-4)} copied`}
                />
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default AccountName;
