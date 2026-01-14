import React, {
  ChangeEvent,
  FC,
  useCallback,
  useState,
  ReactNode,
} from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useActiveWallet } from '@/context/wallet';
import { Button } from '../ui/button';
import { useCoinPrice } from '@/hooks/use-coin-price';
import { useBalance } from '@/hooks/use-balance';
import { toast } from 'sonner';
import { NumericFormat } from 'react-number-format';
import Sol from '@/public/sol.svg';
import { ArrowDown, Loader2 } from 'lucide-react';
import DisplayNumber from '../DisplayNumber';
import OpenInNew from '@/public/open_in_new.svg';
import Link from 'next/link';
import BigNumber from 'bignumber.js';
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from '@solana/web3.js';
import { useTranslations } from 'next-intl';

const WithdrawModal: FC<{ trigger: ReactNode }> = ({ trigger }) => {
  const t = useTranslations();
  const [isLoading, setIsLoading] = useState(false);
  const { wallet } = useActiveWallet();
  const [solInput, setSolInput] = useState('');
  const [targetAddress, setTargetAddress] = useState('');
  const { solToUsdc } = useCoinPrice();
  const { solBalance } = useBalance();

  const handleClickMax = useCallback(() => {
    setSolInput(solBalance);
  }, [solBalance]);
  const handleSolInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSolInput(value);
    },
    [],
  );
  const handleTargetAddressChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      setTargetAddress(e.target.value);
    },
    [],
  );
  const handleWithdraw = useCallback(async () => {
    if (!wallet?.solanaAddress || !wallet?.walletAPI) {
      return;
    }
    if (!solInput) {
      toast.error(t('Please enter the amount to withdraw'));
      return;
    }
    let toPubkey: PublicKey;
    try {
      toPubkey = new PublicKey(targetAddress);
    } catch {
      toast.error(t('Please enter a valid Solana address'));
      return;
    }

    setIsLoading(true);
    const fromPubkey = new PublicKey(wallet.solanaAddress);

    try {
      const transferTransaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey,
          lamports: BigNumber(solInput)
            .times(BigNumber(LAMPORTS_PER_SOL))
            .toNumber(),
        }),
      );
      transferTransaction.feePayer = fromPubkey;
      const signedTransaction = await wallet?.walletAPI?.signSolanaTransaction(
        transferTransaction,
        wallet?.solanaAddress,
      );
      await wallet?.walletAPI?.sendSolanaTransaction(
        signedTransaction.serialize(),
      );
      toast.success(t('Withdrawal successful'));
    } catch (error) {
      console.error('Error withdrawing: ', (error as Error)?.message);
      toast.error(t(`Error withdrawing: ${(error as Error)?.message}`));
    } finally {
      setIsLoading(false);
    }
  }, [solInput, targetAddress, wallet, t]);

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="w-[456px] gap-0 border-none p-0">
        <DialogHeader className="flex h-[56px] justify-center border-b border-white/10">
          <DialogTitle className="ml-4">Withdraw</DialogTitle>
        </DialogHeader>
        <div className="p-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex h-8 flex-1 items-center rounded border border-white/10 px-2">
              <Sol className="mr-2 h-5 w-5" />
              <span className="text-slate-50">Solana</span>
            </div>
            <div className="ml-2 flex h-8 flex-1 items-center justify-between rounded border border-white/10 px-2">
              <span className="text-[#787A8B]">Balance : </span>
              <DisplayNumber
                amount={solBalance}
                className="text-right text-slate-50"
                suffix=" SOL"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="rounded-md border border-white/10 p-4 transition-all duration-300 hover:border-white/20 [&&:focus-within]:border-white/50">
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-gray-400">{t('Withdraw Amount')}</span>
                <div>
                  <span
                    className="text-brand-primary cursor-pointer"
                    onClick={handleClickMax}
                  >
                    {t('MAX')}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <NumericFormat
                  value={solInput}
                  placeholder="0.00"
                  isAllowed={({ floatValue }) => {
                    return typeof floatValue === 'number'
                      ? floatValue <= Number(solBalance) && floatValue >= 0
                      : true;
                  }}
                  onChange={handleSolInputChange}
                  className="w-full bg-transparent text-xl text-slate-50 focus:outline-none"
                />
                <div className="flex flex-[0_0_100px] items-center justify-end">
                  <Sol className="mr-2 h-5 w-5" />
                  <span className="text-lg text-slate-50">SOL</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-white/40">
              {solInput && (
                <span>
                  ≈${BigNumber(solInput).times(BigNumber(solToUsdc)).toString()}
                </span>
              )}
            </div>
          </div>

          <div className="my-4 flex justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#25272F]">
              <ArrowDown className="h-5 w-5 text-slate-50" />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex h-8 items-center rounded border border-white/10 px-2">
              <Sol className="mr-2 h-5 w-5" />
              <span className="text-slate-50">Solana</span>
            </div>
            <div className="flex h-8 items-center justify-between rounded border border-white/10 px-2">
              <span className="mr-2 text-white/80">Address</span>
              <input
                placeholder="Address of destination wallet"
                value={targetAddress}
                onChange={handleTargetAddressChange}
                className="w-full bg-transparent text-xs text-slate-50 focus:outline-none"
              />
              {targetAddress && (
                <Link
                  href={`https://solscan.io/account/${targetAddress}`}
                  target="_blank"
                >
                  <OpenInNew className="text-brand-primary size-5 flex-[0_0_20px]" />
                </Link>
              )}
            </div>
            <div className="mb-4 rounded-md border border-white/10 p-4 transition-all duration-300 hover:border-white/20 [&&:focus-within]:border-white/50">
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-gray-400">{t('To')}</span>
              </div>
              <div className="flex items-center justify-between">
                <NumericFormat
                  value={solInput}
                  placeholder="0.00"
                  isAllowed={({ floatValue }) => {
                    return typeof floatValue === 'number'
                      ? floatValue >= 0
                      : true;
                  }}
                  onChange={handleSolInputChange}
                  className="w-full bg-transparent text-xl text-slate-50 focus:outline-none"
                />
                <div className="flex flex-[0_0_100px] items-center justify-end">
                  <Sol className="mr-2 h-5 w-5" />
                  <span className="text-lg text-slate-50">SOL</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto border-t border-white/10 p-4">
          <Button
            className="h-10 w-full"
            onClick={handleWithdraw}
            disabled={!wallet || isLoading || !solInput || !targetAddress}
          >
            <span className="flex items-center justify-center gap-2">
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <span>{t('Withdraw')}</span>
              )}
            </span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WithdrawModal;
