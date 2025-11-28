// Client-side functions to call our Next.js API routes for Bridge API

import type {
  BankDepositToOnChainAddressRequest,
  BridgeBankDepositToOnChainAddressResponse,
  WithdrawRequest,
  WithdrawResponse,
  ExternalAccountsResp,
  ExternalAccount,
  CreateExternalAccountsRequest,
  BridgeKYCLinksResp,
  BridgeKYCLinks,
  TransferDetail,
} from '@/types/bridge.xyz';

export const createBridgeKYCLinks = async (
  fullName: string,
  email: string,
  returnUrl?: string,
): Promise<BridgeKYCLinks> => {
  const response = await fetch('/api/bridge?action=createBridgeKYCLinks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fullName,
      email,
      returnUrl,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create onboard session');
  }

  const json: BridgeKYCLinks = await response.json();
  console.log('createBridgeKYCLinks: ', json);
  return json;
};

export const getBridgeKYCLinks = async (
  customerId: string,
): Promise<BridgeKYCLinks> => {
  const response = await fetch(
    `/api/bridge?action=getBridgeKYCLinks&customerId=${customerId}`,
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create onboard session');
  }

  const json: BridgeKYCLinksResp = await response.json();
  console.log('getBridgeKYCLinks: ', json);
  return json.data[0];
};

export const getTransferDetail = async (
  transferId: string,
): Promise<TransferDetail> => {
  const response = await fetch(
    `/api/bridge?action=getTransferDetail&transferId=${transferId}`,
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get transfer detail');
  }

  const json: TransferDetail = await response.json();
  console.log('getTransferDetail: ', json);
  return json;
};

export const getExternalAccounts = async (
  customerId: string,
): Promise<ExternalAccount[]> => {
  const response = await fetch(
    `/api/bridge?action=getExternalAccounts&customerId=${customerId}`,
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get external accounts');
  }

  const json: ExternalAccountsResp = await response.json();
  console.log('getExternalAccounts: ', json);
  return json.data;
};

export const getExternalAccount = async (
  customerId: string,
  externalAccountId: string,
): Promise<ExternalAccount> => {
  const response = await fetch(
    `/api/bridge?action=getExternalAccount&customerId=${customerId}&externalAccountId=${externalAccountId}`,
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get external account');
  }

  const json: ExternalAccount = await response.json();
  console.log('getExternalAccount: ', json);
  return json;
};

export const createExternalAccount = async (
  customerId: string,
  request: CreateExternalAccountsRequest,
): Promise<ExternalAccount> => {
  const response = await fetch(
    `/api/bridge?action=createExternalAccount&customerId=${customerId}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    },
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get external accounts');
  }

  const json: ExternalAccount = await response.json();
  console.log('getExternalAccounts: ', json);
  return json;
};

export const bankDepositToOnChainAddress = async (
  request: BankDepositToOnChainAddressRequest,
): Promise<BridgeBankDepositToOnChainAddressResponse> => {
  const response = await fetch(
    '/api/bridge?action=bankDepositToOnChainAddress',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    },
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(
      error.error || 'Failed to make bank deposit to on chain address',
    );
  }

  const json: BridgeBankDepositToOnChainAddressResponse = await response.json();
  console.log('bankDepositToOnChainAddress: ', json);
  return json;
};

export const withdraw = async (
  request: WithdrawRequest,
): Promise<WithdrawResponse> => {
  const response = await fetch('/api/bridge?action=withdraw', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(
      error.error || 'Failed to make on chain address withdraw to bank',
    );
  }

  const json: WithdrawResponse = await response.json();
  console.log('withdrawResponse: ', json);
  return json;
};
