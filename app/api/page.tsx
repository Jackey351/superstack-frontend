'use client';

import APIIcon from '@/public/api.svg';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { CreateAPIProvider, useCreateAPIContext } from './components/context';
import CreateAPIDialog from './components/CreateAPIDialog';
import { APITableContext } from './context/APITableContext';
import { useContext } from 'react';
import APITable from '@/components/TradingTables/components/TradingTable';
import Link from 'next/link';
import { useActiveWallet } from '@/context/wallet';
import { useWalletConnectContext } from '@/components/WalletConnect/context';
import { cn } from '@/lib/utils';

export default function APIPage() {
  return (
    <CreateAPIProvider>
      <APIMainComponent />
      <CreateAPIDialog />
    </CreateAPIProvider>
  );
}

function APIMainComponent() {
  const t = useTranslations();
  const { setIsOpen } = useCreateAPIContext();
  const { setIsOpen: setIsConnectDialogOpen } = useWalletConnectContext();

  const { wallet } = useActiveWallet();
  const { columns, data, loading, error } = useContext(APITableContext);

  return (
    <div className="flex min-h-[calc(100vh-100px)] flex-col items-center justify-center">
      <APIIcon />
      <div className="text-slate-20 w-auto px-4 text-center sm:w-140">
        {t(
          'Use Superstack’s wallet and trading APIs to access account balances, manage funds, and execute trades across a wide range of markets',
        )}
      </div>
      <div
        className={cn(
          'flex gap-3 pt-7 text-sm text-slate-50',
          data.length === 0 && 'pb-20',
        )}
      >
        <Link
          href={`https://docs.superstack.xyz/for-developers/api`}
          target="_blank"
          rel="noreferrer noopener"
        >
          <Button className="bg-white-300 border-white-100 h-9 rounded-md border px-3 font-medium hover:bg-white/8">
            {t('Read Docs')}
          </Button>
        </Link>
        <Button
          className="h-9 rounded-md px-3 font-medium"
          onClick={() => {
            if (!wallet?.solanaAddress) {
              // connect();
              setIsConnectDialogOpen(true);
              return;
            }
            setIsOpen(true);
          }}
        >
          {t('Generate API Key')}
        </Button>
      </div>
      {data.length > 0 && (
        <div className="w-full max-w-[1286px] px-4 pt-[53px] pb-[30px]">
          <APITable
            data={data}
            loading={loading}
            error={error}
            columns={columns}
          />
        </div>
      )}
    </div>
  );
}
