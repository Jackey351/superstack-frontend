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
    useLighterWebsocket.getState().actions.switchAccount(
      269,
      true,
      async () => Promise.resolve(),
      () =>
        Promise.resolve({
          token:
"1764336384:269:0:834e19e74e4fa57fa6b78cae4692241bf3f6305db323ba6fef296d43bf36db93341a351c43fb6c7f1b65b9467fbbdca96e4b1c3e594855419270590225b3e8a673bb1ff3119033e06e0fefbb1499ca5a"

        }),
    );
  }, [ws]);

  return (
    <LighterContext.Provider value={{}}>{children}</LighterContext.Provider>
  );
};
