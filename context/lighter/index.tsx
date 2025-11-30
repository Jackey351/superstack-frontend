import { useLighterWebsocket } from '@/services/lighter/useLighterWebsocket';
import {
  initializeAccountInfo,
  initializeLighterData,
  initializeLighterForwardAddress,
} from '@/services/lighter/useLighter';
import { createContext, FC, useEffect } from 'react';
import { useWallet } from 'superstack-wallet-sdk';
import { IS_PROD_UAT_ENV, isHyperliquidTestnet } from '@/constants';
import { useLighter } from '@/services/lighter/useLighter';
import { useLighterAccount } from '@/services/lighter';

export const LighterContext = createContext({});

let interval: NodeJS.Timeout | undefined;

export const LighterProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { wallet } = useWallet();
  const lighterAuthInfo = useLighter((state) => state.authInfo);
  const lighterAccountInfo = useLighterAccount();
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
          initializeAccountInfo('0x9ac9b96b2B3638Df325B974075329E5Cc59469E1');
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
    if (!ws || !lighterAuthInfo.auth || !lighterAccountInfo.account_index) {
      return;
    }
    useLighterWebsocket.getState().actions.switchAccount(
      lighterAccountInfo.account_index,
      true,
      async () => Promise.resolve(),
      () =>
        Promise.resolve({
          token: lighterAuthInfo.auth,
        }),
    );
  }, [lighterAccountInfo.account_index, lighterAuthInfo.auth, ws]);

  return (
    <LighterContext.Provider value={{}}>{children}</LighterContext.Provider>
  );
};
