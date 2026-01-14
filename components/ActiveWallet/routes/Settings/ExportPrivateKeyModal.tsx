'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useEffect, useMemo, useState } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { Checkbox } from '@/components/ui/checkbox';
import CopyIcon from '@/components/CopyIcon';

import HyperliquidIcon from '@/components/HyperliquidIcon';
import { useTwapActiveTable } from '@/components/TradingTables/tables/perps/useTwapActiveTable';
import { usePerpsPositionTable } from '@/components/TradingTables/tables/perps/usePositionTable';
import { usePerpsOpenOrdersTable } from '@/components/TradingTables/tables/perps/useOpenOrders';
import { useIsExported } from '@/context/exported';
import { initExport, finalExport, generateRandom32Char } from '@/api/export';
import SolIcon from '@/components/SolIcon';
import { PerpsTradingTablesSource } from '@/components/TradingTables/context/types';

interface ExportPrivateKeyModalProps {
  trigger: React.ReactNode;
}

export default function ExportPrivateKeyModal({
  trigger,
}: ExportPrivateKeyModalProps) {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const address = wallet?.ethereumAddress;
  const pub_key = wallet?.solanaAddress;
  const [currentStep, setCurrentStep] = useState<
    'continue' | 'reveal' | 'copy'
  >('continue');

  const [isOpen, setIsOpen] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [isChecked2, setIsChecked2] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [isExported, setIsExported] = useIsExported();
  const [exportedPrivateKey, setExportedPrivateKey] = useState<string>('');
  const [, setExportedSolanaPrivateKey] = useState<string>('');

  const { handleCancelAllOrders: handleCancelAllPerpsSwapOrders } =
    useTwapActiveTable({
      walletAddress: wallet?.ethereumAddress ?? undefined,
      isPerps: true,
      tradable: true,
    });
  const { handleCancelAllOrders: handleCancelAllHyperCoreTwapOrders } =
    useTwapActiveTable({
      walletAddress: wallet?.ethereumAddress ?? undefined,
      isPerps: false,
      tradable: true,
    });
  const { handleCloseAllPositions } = usePerpsPositionTable({
    walletAddress: wallet?.ethereumAddress ?? undefined,
    tradable: true,
    source: PerpsTradingTablesSource.Portfolio,
  });
  const { handleCancelAllOrders: handleCancelAllOpenOrders } =
    usePerpsOpenOrdersTable({
      walletAddress: wallet?.ethereumAddress ?? undefined,
      tradable: true,
    });

  const handleContinue = async () => {
    setCurrentStep('reveal');
  };

  useEffect(() => {
    if (isExported) {
      setCurrentStep('copy');
    }
  }, [isExported]);

  useEffect(() => {
    if (!isOpen) {
      setIsChecked2(false);
      setIsChecked(false);
      setCurrentStep('continue');
    }
  }, [isOpen]);

  useEffect(() => {
    if (isExported && pub_key) {
      (async () => {
        const user_nonce = generateRandom32Char();
        const server_nonce = await initExport(user_nonce);
        const resp = await finalExport(user_nonce, server_nonce, false);
        const privateKey = resp.wallets.find(
          (wallet) => wallet.address === address, // TODO only show hypercore address privatekey for now
        )?.private_key;
        if (privateKey) {
          setExportedPrivateKey(privateKey);
        }
        const solanaPrivateKey = resp.wallets.find(
          (wallet) => wallet.address === pub_key,
        )?.private_key;
        if (solanaPrivateKey) {
          setExportedSolanaPrivateKey(solanaPrivateKey);
        }
        setCurrentStep('copy');
      })();
    }
  }, [address, isExported, pub_key]);

  /**
   * 1. close all twap orders, close all open orders, close all positions
   * 2. export private key
   * 3. set isExported to true
   */
  const handleExport = async () => {
    try {
      if (!pub_key) {
        return;
      }
      setExporting(true);
      await handleCancelAllPerpsSwapOrders();
      await handleCancelAllHyperCoreTwapOrders();
      await handleCloseAllPositions();
      await handleCancelAllOpenOrders();

      const user_nonce = generateRandom32Char();
      const server_nonce = await initExport(user_nonce); // TODO use solana address as pub_key for now
      const res = await finalExport(user_nonce, server_nonce, true);
      const privateKey = res.wallets.find(
        (wallet) => wallet.address === address, // TODO only show hypercore address privatekey for now
      )?.private_key;
      if (privateKey) {
        setExportedPrivateKey(privateKey);
      }
      const solanaPrivateKey = res.wallets.find(
        (wallet) => wallet.address === pub_key,
      )?.private_key;
      if (solanaPrivateKey) {
        setExportedSolanaPrivateKey(solanaPrivateKey);
      }
      setIsExported(true);
      setCurrentStep('copy');
    } catch (e) {
      console.error(e);
      toast.error(t('Failed to export private key'));
    } finally {
      setExporting(false);
    }
  };

  const list = useMemo(() => {
    return [
      {
        name: 'HyperCore',
        address: address,
        privateKey: exportedPrivateKey,
      },
      // {
      //   name: 'Solana',
      //   address: pub_key,
      //   privateKey: exportedSolanaPrivateKey,
      // },
    ];
  }, [address, exportedPrivateKey]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2">
        <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
          <DialogTitle className="relative flex w-full items-center justify-center px-5 text-base font-normal">
            {currentStep === 'continue'
              ? t('Are you sure')
              : t('Export Private Key')}
          </DialogTitle>
        </DialogHeader>

        {currentStep === 'copy' ? (
          <div className="flex flex-col gap-6 p-4 text-slate-200">
            {list.map((item) => (
              <div key={item.name}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {item.name === 'HyperCore' ? (
                      <HyperliquidIcon className="size-4" />
                    ) : (
                      <SolIcon className="size-4" />
                    )}
                    <span className="text-sm text-slate-50">{item.name}</span>
                  </div>

                  <div className="group flex items-center gap-2">
                    <CopyIcon
                      value={item.address ?? ''}
                      displayText={`${item.address?.slice(0, 6)}...${item.address?.slice(-4)}`}
                      textClassName="text-slate-400 transition-colors group-hover:text-slate-50 text-sm"
                      className="text-slate-400 transition-colors group-hover:text-slate-50"
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-4 rounded-lg bg-black/40 px-5 py-4">
                  <div className="flex-1 text-sm break-all text-slate-50">
                    {item.privateKey}
                  </div>
                  <CopyIcon
                    value={item.privateKey ?? ''}
                    className="text-brand-primary hover:text-brand-primary-hover"
                    iconClassName="size-5!"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : currentStep === 'continue' ? (
          <div className="flex flex-col gap-4 p-4 text-sm text-slate-200">
            {t('export_private_key_warning')}
            <div
              className="flex cursor-pointer items-center gap-3 text-sm"
              onClick={() => setIsChecked(!isChecked)}
            >
              <Checkbox
                checked={isChecked}
                onCheckedChange={(checked) => setIsChecked(checked as boolean)}
                className="size-4 shrink-0"
              />
              {t('export_private_key_understand')}
            </div>
            <Button
              variant="destructive"
              className="h-11 w-full rounded-full"
              onClick={handleContinue}
              disabled={!isChecked}
            >
              {t('Continue')}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 p-4 text-sm text-slate-200">
            <p>{t('once_you_export_your_private_key')}</p>
            <ul className="list-disc pl-5">
              <li>{t('export_private_key_warning_1')}</li>
              <li>{t('export_private_key_warning_2')}</li>
            </ul>
            <p>{t('by_continuing_to_export')}</p>
            <p>{t('can_not_be_undone')}</p>

            <div
              className="flex cursor-pointer items-center gap-3 text-sm"
              onClick={() => setIsChecked2(!isChecked2)}
            >
              <Checkbox
                checked={isChecked2}
                onCheckedChange={(checked) => setIsChecked2(checked as boolean)}
                className="size-4 shrink-0"
              />
              {t('I understand the risks and want to proceed')}
            </div>

            <Button
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full"
              onClick={handleExport}
              variant="destructive"
              disabled={exporting || !isChecked2}
            >
              {exporting && <Loader2 className="size-4 animate-spin" />}
              {t('Reveal Private Key')}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
