import {
  CWIUpdatePayload,
  fetchCWI,
  updateCWI as updateCWIAPI,
} from '@/api/cwi';
import { useQuery } from '@tanstack/react-query';
import { atom, useAtom } from 'jotai';
import { createContext, FC, SetStateAction, useEffect } from 'react';
import { useActiveWallet } from 'superstack-wallet-sdk';
import { accessTokenAtom } from '../referral';
import { jwtDecode } from 'jwt-decode';
import { useActiveWallet as useWallet } from '../wallet';

export const CustomerIdAtom = atom<string | undefined>();

export const IsKYCDoneAtom = atom<boolean | undefined>();

export const TransferIdAtom = atom<string | undefined>();

export const WithdrawIdAtom = atom<string | undefined>();

export const isSettingOpenOnMarketsPageAtom = atom<boolean | undefined>();

export const resetOpenOnMarketsPageAtom = atom<boolean | undefined>();

export type ExtraType = {
  openOnMarketsPage?: boolean | undefined;
  lastVisitedMarket?: string | undefined;
  dismissAnnouncementNotificationIds?: number[];
};

export const ExtraAtom = atom<ExtraType>({
  openOnMarketsPage: undefined,
  lastVisitedMarket: undefined,
});

export interface CWIContext {
  isFetchingCWI: boolean | undefined;
  customerId: string | undefined;
  isKYCDone: boolean | undefined;
  transferId: string | undefined;
  withdrawId: string | undefined;
  isSettingOpenOnMarketsPage: boolean | undefined;
  isResetOpenOnMarketsPage: boolean | undefined;
  extra: {
    openOnMarketsPage?: boolean | undefined;
    lastVisitedMarket?: string | undefined;
    dismissAnnouncementNotificationIds?: number[];
  };
  setCustomerId: React.Dispatch<SetStateAction<string | undefined>>;
  setIsKYCDone: React.Dispatch<SetStateAction<boolean | undefined>>;
  setTransferId: React.Dispatch<SetStateAction<string | undefined>>;
  setWithdrawId: React.Dispatch<SetStateAction<string | undefined>>;
  setIsSettingOpenOnMarketsPage: React.Dispatch<
    SetStateAction<boolean | undefined>
  >;
  setIsResetOpenOnMarketsPage: React.Dispatch<
    SetStateAction<boolean | undefined>
  >;
  setExtra: React.Dispatch<SetStateAction<ExtraType>>;
  updateCWI: (
    payload: Omit<CWIUpdatePayload, 'extra'> & { extra?: ExtraType },
  ) => Promise<void>;
}

export const CWIContext = createContext<CWIContext>({
  isFetchingCWI: undefined,
  customerId: undefined,
  isKYCDone: undefined,
  transferId: undefined,
  withdrawId: undefined,
  extra: {
    openOnMarketsPage: undefined,
    lastVisitedMarket: undefined,
    dismissAnnouncementNotificationIds: [],
  },
  isSettingOpenOnMarketsPage: undefined,
  isResetOpenOnMarketsPage: undefined,
  setCustomerId: () => {},
  setIsKYCDone: () => {},
  setTransferId: () => {},
  setWithdrawId: () => {},
  setIsSettingOpenOnMarketsPage: () => {},
  setIsResetOpenOnMarketsPage: () => {},
  setExtra: () => {},
  updateCWI: async () => {},
});

export const CWIProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { wallet } = useActiveWallet();
  const [customerId, setCustomerId] = useAtom(CustomerIdAtom);
  const [isKYCDone, setIsKYCDone] = useAtom(IsKYCDoneAtom);
  const [transferId, setTransferId] = useAtom(TransferIdAtom);
  const [withdrawId, setWithdrawId] = useAtom(WithdrawIdAtom);
  const [extra, setExtra] = useAtom(ExtraAtom);
  const [accessToken, setAccessToken] = useAtom(accessTokenAtom);
  const [isSettingOpenOnMarketsPage, setIsSettingOpenOnMarketsPage] = useAtom(
    isSettingOpenOnMarketsPageAtom,
  );
  const [isResetOpenOnMarketsPage, setIsResetOpenOnMarketsPage] = useAtom(
    resetOpenOnMarketsPageAtom,
  );
  const { refetchSession } = useWallet();

  const { data: cwiData, isFetching: isFetchingCWI } = useQuery({
    queryKey: ['cwi', wallet?.solanaAddress ?? ''],
    queryFn: ({ queryKey: [, params] }) => fetchCWI(params),
    enabled: !!wallet?.solanaAddress,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!wallet?.address) {
      setCustomerId(undefined);
      setIsKYCDone(undefined);
      setTransferId(undefined);
      setWithdrawId(undefined);
      setExtra({
        openOnMarketsPage: undefined,
        lastVisitedMarket: undefined,
        dismissAnnouncementNotificationIds: [],
      });
      setIsSettingOpenOnMarketsPage(undefined);
      setIsResetOpenOnMarketsPage(undefined);
    }
  }, [
    wallet,
    setCustomerId,
    setIsKYCDone,
    setTransferId,
    setWithdrawId,
    setExtra,
    setIsSettingOpenOnMarketsPage,
    setIsResetOpenOnMarketsPage,
  ]);

  useEffect(() => {
    if (cwiData) {
      setCustomerId(cwiData?.customer_id);
      setIsKYCDone(cwiData?.is_kyc_done);
      setTransferId(cwiData?.transfer_id);
      if (cwiData.extra) {
        setExtra(JSON.parse(cwiData.extra));
      }
    } else {
      setCustomerId(undefined);
      setIsKYCDone(undefined);
      setTransferId(undefined);
      setWithdrawId(undefined);
      setExtra({
        openOnMarketsPage: undefined,
        lastVisitedMarket: undefined,
        dismissAnnouncementNotificationIds: [],
      });
      setIsSettingOpenOnMarketsPage(undefined);
      setIsResetOpenOnMarketsPage(undefined);
    }
  }, [
    cwiData,
    setCustomerId,
    setIsKYCDone,
    setExtra,
    setTransferId,
    setWithdrawId,
    setIsSettingOpenOnMarketsPage,
    setIsResetOpenOnMarketsPage,
  ]);

  const updateCWI = async (
    params: Omit<CWIUpdatePayload, 'extra'> & { extra?: ExtraType },
  ) => {
    let finalAccessToken = accessToken!;
    const decoded = jwtDecode(accessToken!);
    if (decoded.exp && Date.now() >= Number(`${decoded.exp}000`)) {
      const res = await refetchSession();
      finalAccessToken = res.data?.access_token ?? '';
      setAccessToken(finalAccessToken);
    }
    const { extra, ...rest } = params;
    const payload = {
      ...rest,
      ...(params.extra && {
        extra: JSON.stringify(params.extra),
      }),
    };
    updateCWIAPI(payload, finalAccessToken);
  };

  return (
    <CWIContext.Provider
      value={{
        isFetchingCWI,
        customerId,
        isKYCDone,
        transferId,
        withdrawId,
        extra,
        isSettingOpenOnMarketsPage,
        isResetOpenOnMarketsPage,
        setCustomerId,
        setIsKYCDone,
        setTransferId,
        setWithdrawId,
        setExtra,
        setIsSettingOpenOnMarketsPage,
        setIsResetOpenOnMarketsPage,
        updateCWI,
      }}
    >
      {children}
    </CWIContext.Provider>
  );
};
