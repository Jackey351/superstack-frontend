import React, { memo, useState } from 'react';
// import TuneIcon from '@/public/tune.svg';
// import BTC from '@/public/btc.svg';
// import ETH from '@/public/eth.svg';
// import SOL from '@/public/sol.svg';
// import LinkIcon from '@/public/link.svg';
// import GasIcon from '@/public/local_gas_station.svg';
// import DatabaseIcon from '@/public/database.svg';
// import ActiveWallet from '../ActiveWallet';
import AccountIcon from '@/public/person.svg';
import { Separator } from '../ui/separator';
// import TradingSettingsModal from '../TradingSettings/SettingViewModal';
import ConnectionStatus from './ConnectionStatus';
import SocialLinks from './SocialLinks';
import Balance from './Balance';

import Watchlist from '../WatchList';
import AccountModeToggle from './AccountModeToggle';
import { useCrossMargin } from '@/context/crossMargin';
// import SpotPresetSelector from '../SpotPreset/SpotPresetSelector';
// import { SpotPresetSide } from '../SpotPreset/formSchema';
// import { TokenChain } from '@/services/OrderService/types';
import { useSearchParams } from 'next/navigation';
import { useActiveWallet } from '@/context/wallet';
import AccountSelector from '../AccountSelector';
import { useMisc } from '@/hooks/use-misc';
import { cn } from '@/lib/utils';

const Footer = memo(() => {
  // const pathname = usePathname();
  const query = useSearchParams();
  const { wallet } = useActiveWallet();
  const { accountName } = useMisc();
  const { isCrossMarginEnabled } = useCrossMargin();
  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);
  const isWalletConnected = !!wallet?.solanaAddress;

  // let spotPresetOrderMethod = TokenChain.Solana;
  // if (pathname.includes('/perps/')) {
  //   spotPresetOrderMethod = TokenChain.HyperPerps;
  // }

  if (query.get('hideFooter') === 'true') {
    return null;
  }

  return (
    <>
      <div className="hidden h-[36px] flex-[0_0_36px] md:block" />
      <footer className="fixed right-0 bottom-0 left-0 hidden h-[36px] items-center justify-between bg-transparent px-4 py-2 md:flex">
        <div className="flex flex-1 items-center gap-3.5">
          <ConnectionStatus />
          {isWalletConnected && (
            <>
              <Separator orientation="vertical" className="bg-white-300 !h-4" />
              <AccountSelector
                open={accountSelectorOpen}
                onOpenChange={setAccountSelectorOpen}
                trigger={
                  <div
                    className={cn(
                      'flex items-center gap-2',
                      'cursor-pointer transition-colors duration-200',
                      accountSelectorOpen
                        ? 'text-slate-50'
                        : 'text-slate-500 hover:text-slate-50',
                    )}
                  >
                    <AccountIcon className="size-2.5" />
                    <span className="text-sm">{accountName}</span>
                  </div>
                }
              />
              <Separator orientation="vertical" className="bg-white-300 !h-4" />
              <Watchlist />
              {isCrossMarginEnabled && (
                <>
                  <Separator
                    orientation="vertical"
                    className="bg-white-300 !h-4"
                  />
                  <AccountModeToggle />
                </>
              )}
              {/* <Separator orientation="vertical" className="bg-white-300 !h-4" /> */}
              {/* <SpotPresetSelector
                side={SpotPresetSide.BUY}
                defaultTab={
                  spotPresetOrderMethod === TokenChain.HyperPerps
                    ? 'perps'
                    : 'spot'
                }
              /> */}
              {/* <InstantTradeButton /> */}
            </>
          )}
          {/* <Separator orientation="vertical" className="h-3! bg-[#21242D]" />
          <button className="flex items-center gap-1 text-sm text-[#F6931A]">
            <BTC className="size-5" />
            <span>$1882</span>
          </button>
          <Separator orientation="vertical" className="h-3! bg-[#21242D]" />
          <button className="flex items-center gap-1 text-sm text-[#497493]">
            <ETH className="size-5" />
            <span>$1882</span>
          </button>
          <Separator orientation="vertical" className="h-3! bg-[#21242D]" />
          <button className="flex items-center gap-1 text-sm text-[#15F095]">
            <SOL className="size-5" />
            <span>$1882</span>
          </button> */}
        </div>

        <div className="flex items-center gap-4">
          {/* <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 text-[#76798A] text-sm">
                  <LinkIcon className="size-5" />
                  <span>$123.45K</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Estimated Bond Market Cap</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 text-[#76798A] text-sm">
                  <GasIcon className="size-5" />
                  <span>$123.45K</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Recommended Piority Fee</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 text-[#76798A] text-sm">
                  <DatabaseIcon className="size-5" />
                  <span>$123.45K</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Recommended Bribe Fee</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider> */}
          <Balance />
          <SocialLinks />
        </div>
      </footer>
    </>
  );
});

Footer.displayName = 'Footer';

export default Footer;
