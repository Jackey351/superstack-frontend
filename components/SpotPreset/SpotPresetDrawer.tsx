import React, { FC, useCallback, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import SpotPresetDrawerContent from './SpotPresetDrawerContent';
import { SpotPresetSide } from './formSchema';
import { mergeWith } from 'lodash-es';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useSettings } from '@/hooks/use-settings';
import { spotPresetFormSchema } from './formSchema';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { useActiveWallet } from '@/context/wallet';

const SpotPresetDrawer: FC<{
  trigger: React.ReactNode;
  side: SpotPresetSide;
  defaultTab: 'spot' | 'perps';
}> = ({ trigger, side, defaultTab }) => {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const { updateSpotSettings, spotSettings } = useSettings();
  const form = useForm<z.infer<typeof spotPresetFormSchema>>({
    resolver: zodResolver(spotPresetFormSchema),
    defaultValues: spotSettings,
  });
  const { wallet, connect } = useActiveWallet();
  const handleSave = useCallback(
    (values: z.infer<typeof spotPresetFormSchema>) => {
      const newSettings = mergeWith(values, spotSettings, (obj, src) => {
        if (obj === undefined || obj === null || /^\s*$/.test(obj)) {
          return src;
        }
        if (typeof obj === 'string') {
          return obj;
        }
        return undefined;
      });
      updateSpotSettings(newSettings);
      setOpen(false);
    },
    [spotSettings, updateSpotSettings],
  );

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        form.reset(spotSettings);
      } else {
        handleSave(form.getValues());
      }
      setOpen(open);
    },
    [form, handleSave, spotSettings],
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        asChild
        onClick={(e) => {
          if (!wallet?.solanaAddress) {
            connect();
            e.preventDefault();
          }
        }}
      >
        {trigger}
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(e) => {
          e.preventDefault();
        }}
        className="bg-white-100-gradient border-white-200 flex max-w-[400px]! flex-col p-0 backdrop-blur-[50px]"
      >
        <DialogHeader className="border-white-200 flex h-[48px] w-full justify-center border-b">
          <DialogTitle className="relative flex w-full items-center justify-center px-5 pt-0.5 text-base font-normal">
            {t('Settings')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-1 flex-col overflow-hidden px-1">
          <SpotPresetDrawerContent
            form={form}
            handleSave={handleSave}
            side={side}
            defaultTab={defaultTab}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SpotPresetDrawer;
