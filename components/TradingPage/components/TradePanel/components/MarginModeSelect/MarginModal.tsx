import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useUpdateLeverage } from '@/hooks/use-update-leverage';
import { cn } from '@/lib/utils';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { LeverageType } from '@/services/OrderService/types';
import { UpdateLeverageParameters } from '@nktkas/hyperliquid';
import { Check, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FC, useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

const MarginModal: FC<{ trigger: React.ReactNode; onlyIsolated: boolean }> = ({
  trigger,
  onlyIsolated,
}) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const { tradingToken } = useOrderService();
  const leverageType = tradingToken.leverageType;
  const [selectedLeverageType, setSelectedLeverageType] =
    useState(leverageType);
  const { updateLeverage, isCommittingLeverage } = useUpdateLeverage();

  const handleSubmit = useCallback(async () => {
    if (tradingToken.hasPosition) {
      toast.error(t('Cannot_switch_leverage_error'));
      return;
    }
    const updateLeverageParams: UpdateLeverageParameters = {
      asset: tradingToken.hyperliquidCoinIndex,
      leverage: Number(tradingToken.leverage),
      isCross: selectedLeverageType === LeverageType.CROSS,
    };
    await updateLeverage(
      { ...updateLeverageParams, symbol: tradingToken.symbol },
      {
        shouldShowSuccessToast: false,
        shouldShowErrorToast: true,
        marginErrorMessage: true,
      },
    );
    setIsOpen(false);
    setTimeout(() => {
      toast.success(
        selectedLeverageType === LeverageType.CROSS
          ? t('Changed to cross margin')
          : t('Changed to isolated margin'),
      );
    }, 0);
  }, [
    selectedLeverageType,
    t,
    tradingToken.hasPosition,
    tradingToken.hyperliquidCoinIndex,
    tradingToken.leverage,
    tradingToken.symbol,
    updateLeverage,
  ]);

  useEffect(() => {
    if (isOpen) {
      setSelectedLeverageType(leverageType);
    }
  }, [isOpen, leverageType]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2">
        <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
          <DialogTitle className="relative flex w-full items-center justify-center px-5 text-base font-normal">
            {t('Margin Mode')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-1 px-3 pt-2 pb-4">
          <div
            className={cn(
              'flex items-center justify-between rounded-xl px-4 py-3',
              onlyIsolated ? 'cursor-not-allowed' : 'cursor-pointer',
              selectedLeverageType === LeverageType.CROSS
                ? 'border-white-200 border'
                : 'border border-transparent',
              {
                'bg-white/4': selectedLeverageType === LeverageType.CROSS,
              },
            )}
            onClick={() => {
              if (onlyIsolated) {
                return;
              }
              setSelectedLeverageType(LeverageType.CROSS);
            }}
          >
            <div className={cn('flex flex-col gap-1')}>
              <div className="text-[15px]">{t('Cross')}</div>
              <p className="text-xs text-slate-400">
                {t('Cross_margin_warning')}
              </p>
            </div>
            <div className="flex size-5 flex-[0_0_40px] justify-end">
              {selectedLeverageType === LeverageType.CROSS && (
                <Check className="text-brand-primary size-5" />
              )}
            </div>
          </div>
          <div
            className={cn(
              'flex cursor-pointer items-center justify-between rounded-xl px-4 py-3',
              selectedLeverageType === LeverageType.ISOLATED
                ? 'border-white-200 border'
                : 'border border-transparent',
              {
                'bg-white/4': selectedLeverageType === LeverageType.ISOLATED,
              },
            )}
            onClick={() => setSelectedLeverageType(LeverageType.ISOLATED)}
          >
            <div className={cn('flex flex-col gap-1')}>
              <div className="text-[15px]">{t('Isolated')}</div>
              <p className="text-xs text-slate-400">
                {t('Isolated_margin_warning')}
              </p>
            </div>
            <div className="flex size-5 flex-[0_0_40px] justify-end">
              {selectedLeverageType === LeverageType.ISOLATED && (
                <Check className="text-brand-primary size-5" />
              )}
            </div>
          </div>
          <Button
            className="mt-3 h-10 w-full rounded-full"
            onClick={handleSubmit}
            disabled={
              isCommittingLeverage || selectedLeverageType === leverageType
            }
          >
            {isCommittingLeverage && (
              <Loader2 className="size-4 animate-spin" />
            )}
            {t('Save Changes')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MarginModal;
