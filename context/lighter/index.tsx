import { useLighterWebsocket } from '@/services/lighter/useLighterWebsocket';
import { initializeLighterData } from '@/services/lighter/useLighter';
import { createContext, FC, useEffect } from 'react';
import { IS_PROD_UAT_ENV } from '@/constants';

export const LighterContext = createContext({});

export const LighterProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  useEffect(() => {
    if (!IS_PROD_UAT_ENV) {
      // 初始化 WebSocket 连接
      useLighterWebsocket.getState().actions.init(
        'wss://mainnet.zklighter.elliot.ai/stream',
        () => {},
        () => {},
        async () => null,
        'json', // encoding
        undefined, // server
        undefined, // isSpotEnabled
      );

      // 初始化订单簿详情数据
      initializeLighterData();
    }
  }, []);

  return (
    <LighterContext.Provider value={{}}>{children}</LighterContext.Provider>
  );
};
