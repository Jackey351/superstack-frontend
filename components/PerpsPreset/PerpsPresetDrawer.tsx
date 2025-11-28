import React, { FC, useCallback, useState } from 'react';
import { X } from 'lucide-react';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import PresetSettingIcon from '@/public/preset_setting.svg';
import { useIsMobile } from '@/hooks/use-mobile';
import PerpsPresetDrawerContent from './PerpsPresetDrawerContent';
import { perpsPresetFormSchema } from './formSchema';
import { DEFAULT_SETTINGS } from '@/defaultSettings';
import { mergeWith } from 'lodash-es';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSettings } from '@/hooks/use-settings';
import { z } from 'zod';
import { useTranslations } from 'next-intl';

const PerpsPresetDrawer: FC<{
  trigger: React.ReactNode;
}> = ({ trigger }) => {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const { perpsSettings, updatePerpsSettings } = useSettings();
  const form = useForm<z.infer<typeof perpsPresetFormSchema>>({
    resolver: zodResolver(perpsPresetFormSchema),
    defaultValues: perpsSettings,
  });

  const handleSave = useCallback(
    (values: z.infer<typeof perpsPresetFormSchema>) => {
      const newSettings = mergeWith(
        values,
        DEFAULT_SETTINGS.perpsPresets,
        (obj, src) => {
          if (obj === undefined || obj === null || /^\s*$/.test(obj)) {
            return src;
          }
          if (typeof obj === 'string') {
            return obj;
          }
          return undefined;
        },
      );
      updatePerpsSettings(newSettings);
      setOpen(false);
    },
    [updatePerpsSettings],
  );
  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        form.reset(perpsSettings);
      } else {
        form.handleSubmit(handleSave)();
      }
      setOpen(open);
    },
    [form, handleSave, perpsSettings],
  );

  return (
    <Drawer
      open={open}
      handleOnly
      onOpenChange={handleOpenChange}
      direction={isMobile ? 'bottom' : 'right'}
    >
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent className="">
        <div className="mx-auto flex h-full w-full flex-col overflow-hidden md:h-screen">
          <DrawerHeader className="border-b">
            <DrawerTitle>
              <div className="flex items-center gap-2">
                <PresetSettingIcon className="size-4 flex-shrink-0 text-slate-50" />
                <span className="font-normal">{t('Presets')}</span>
                <DrawerClose asChild>
                  <X className="ml-auto size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
                </DrawerClose>
              </div>
            </DrawerTitle>
          </DrawerHeader>
          <PerpsPresetDrawerContent form={form} handleSave={handleSave} />
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default PerpsPresetDrawer;
