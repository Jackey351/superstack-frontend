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
"1764347473:269:0:e88efb5038ca5cfd22d3d01445632166ab9a85e0e086f4dcad1b2227124ac85fc98daf941fe12109a7f7682158bc797b77ea59ecd7c2b8f21811ed957b7af8431cf43496b4e26c77989d3584b9822a62"

        }),
    );
  }, [ws]);

  return (
    <LighterContext.Provider value={{}}>{children}</LighterContext.Provider>
  );
};
