import { useLighterWebsocket } from '@/services/lighter/useLighterWebsocket';
import {
  initializeAccountInfo,
  initializeLighterData,
  initializeLighterForwardAddress,
} from '@/services/lighter/useLighter';
import { createContext, FC, useEffect } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { IS_PROD_UAT_ENV, isHyperliquidTestnet } from '@/constants';
import { lighterService, useLighterAccount } from '@/services/lighter';

export const LighterContext = createContext({});

let interval: NodeJS.Timeout | undefined;

export const LighterProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { wallet } = useActiveWallet();
  const lighterAccountInfo = useLighterAccount();
  const ws = useLighterWebsocket((state) => state.ws);

  useEffect(() => {
    const run = async () => {
      if (!IS_PROD_UAT_ENV) {
        // Initialize order book details data
        initializeLighterData();

        if (wallet?.ethereumAddress) {
          const l1_address = wallet?.ethereumAddress;
          // Initialize forward address
          interval = await initializeLighterForwardAddress({
            from_addr: l1_address,
            amount: '0',
          });
          // Initialize account info
          initializeAccountInfo(l1_address);
        }

        // Initialize WebSocket connection
        useLighterWebsocket.getState().actions.init(
          `${isHyperliquidTestnet() ? 'wss://testnet.zklighter.elliot.ai' : 'wss://mainnet.zklighter.elliot.ai'}/stream`,
          () => {},
          () => {},
          'json', // encoding
          undefined, // server
          undefined, // isSpotEnabled
        );
      }
    };
    run();
    return () => {
      if (interval) {
        clearInterval(interval);
        interval = undefined;
      }
    };
  }, [wallet, wallet?.ethereumAddress]);

  useEffect(() => {
    if (
      IS_PROD_UAT_ENV ||
      !ws ||
      !lighterAccountInfo?.account_index ||
      lighterAccountInfo?.account_index === -1
    ) {
      return;
    }
    useLighterWebsocket.getState().actions.switchAccount(
      lighterAccountInfo.account_index,
      !!lighterService.getAuthToken(lighterAccountInfo.account_index),
      async () => Promise.resolve(),
      (accountIndex: number) => lighterService.getAuthToken(accountIndex),
    );
  }, [lighterAccountInfo?.account_index, wallet, ws]);

  return (
    <LighterContext.Provider value={{}}>{children}</LighterContext.Provider>
  );
};
