import { useLighterWebsocket } from '@/services/lighter/useLighterWebsocket';
import {
  initializeAccountInfo,
  initializeLighterData,
  initializeLighterForwardAddress,
} from '@/services/lighter/useLighter';
import { createContext, FC, useEffect } from 'react';
import { useWallet } from 'superstack-wallet-sdk';
import { IS_PROD_UAT_ENV, isHyperliquidTestnet } from '@/constants';
import { lighterService, useLighterAccount } from '@/services/lighter';

export const LighterContext = createContext({});

let interval: NodeJS.Timeout | undefined;

export const LighterProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { wallet } = useWallet();
  const lighterAccountInfo = useLighterAccount();
  const ws = useLighterWebsocket((state) => state.ws);

  useEffect(() => {
    const run = async () => {
      if (!IS_PROD_UAT_ENV) {
        // 初始化订单簿详情数据
        initializeLighterData();

        if (wallet?.ethereumAddress) {
          const l1_address = wallet?.ethereumAddress;
          // 初始化forward address
          interval = await initializeLighterForwardAddress({
            from_addr: l1_address,
            amount: '0',
          });
          // 初始化account info
          initializeAccountInfo(
            '0x1031dB2f063DD6137868340208Df1c578faCaDf5' ?? l1_address,
          );
        }

        // 初始化 WebSocket 连接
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
  }, [wallet?.ethereumAddress]);

  useEffect(() => {
    if (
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
  }, [lighterAccountInfo?.account_index, ws]);

  return (
    <LighterContext.Provider value={{}}>{children}</LighterContext.Provider>
  );
};
