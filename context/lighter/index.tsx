import { useLighterWebsocket } from '@/services/lighter/useLighterWebsocket';
import {
  initializeAccountInfo,
  initializeLighterData,
  initializeLighterForwardAddress,
} from '@/services/lighter/useLighter';
import { createContext, FC, useEffect } from 'react';
import { useWallet } from 'superstack-wallet-sdk';
import { IS_PROD_UAT_ENV, isHyperliquidTestnet } from '@/constants';

export const LighterContext = createContext({});

let interval: NodeJS.Timeout | undefined;

export const LighterProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { wallet } = useWallet();
  const ws = useLighterWebsocket((state) => state.ws);

  useEffect(() => {
    const run = async () => {
      if (!IS_PROD_UAT_ENV) {
        // 初始化订单簿详情数据
        initializeLighterData();

        if (wallet?.ethereumAddress) {
          // 初始化forward address
          interval = await initializeLighterForwardAddress({
            from_addr: wallet?.ethereumAddress,
            amount: '0',
          });
          // 初始化account info
          initializeAccountInfo(wallet?.ethereumAddress);
        }

        // 初始化 WebSocket 连接
        useLighterWebsocket.getState().actions.init(
          `${isHyperliquidTestnet() ? 'wss://testnet.zklighter.elliot.ai' : 'wss://mainnet.zklighter.elliot.ai'}/stream`,
          () => {},
          () => {},
          async () => null,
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
    if (!ws) return;
    console.log(111);
    useLighterWebsocket.getState().actions.switchAccount(
      269,
      true,
      async () => Promise.resolve(),
      () =>
        Promise.resolve({
          token:
            "1764259008:269:0:74f4b81fc314b5ef8377af8c1b1b4d32e2528d9fed0a000adfba6a3a7e9ca61892efd15282431a7c505546c6c08e5099e03ba9631e2b62882b91a1718c9a4fe99d4cfcce3008f93fe4cb6f0426cc0c76"

        }),
    );
  }, [ws]);

  return (
    <LighterContext.Provider value={{}}>{children}</LighterContext.Provider>
  );
};
