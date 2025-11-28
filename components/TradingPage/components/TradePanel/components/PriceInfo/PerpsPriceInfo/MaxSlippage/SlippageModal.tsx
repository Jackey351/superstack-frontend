import AmountInput from '@/components/AmountInput';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { DEFAULT_MAX_SLIPPAGE } from '@/constants';
import { useSettings } from '@/hooks/use-settings';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FC, useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const schema = z.object({
  slippage: z.string(),
});

const SlippageModal: FC<{ trigger: React.ReactNode }> = ({ trigger }) => {
  const t = useTranslations();
  const [isLoading, setIsLoading] = useState(false);
  const { updateSpotSettings, spotSettings } = useSettings();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      slippage: DEFAULT_MAX_SLIPPAGE,
    },
  });

  const handleSubmit = useCallback(async () => {
    setIsLoading(true);
    const newPreset = {
      ...spotSettings,
      customMaxSlippage: form.getValues('slippage'),
    };
    updateSpotSettings(newPreset)
      .then(() => {
        toast.success(t('Slippage updated'));
      })
      .catch(() => {
        toast.error(t('Failed to update slippage'));
      })
      .finally(() => {
        setIsLoading(false);
      });
    setIsLoading(false);
  }, [spotSettings, form, updateSpotSettings, t]);

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2">
        <DialogHeader className="mt-1 flex h-[48px] w-full justify-center">
          <DialogTitle className="relative flex w-full items-center px-5 text-base font-normal">
            {t('Max Slippage')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 p-4">
          <Form {...form}>
            <form className="flex flex-col gap-4 p-4">
              <AmountInput
                form={form}
                onChange={(value) => form.setValue('slippage', value)}
                name={`slippage`}
                placeholder="0.0"
                suffix="%"
                prefixClassName="text-sm"
                inputClassName="text-sm [&::placeholder]:font-sans h-7"
                suffixClassName="text-xs"
                min={0}
                max={100}
                shouldRestoreInvalidValueOnBlur={false}
                className="border border-white/5 bg-[#0A0A0B]/50"
              />
            </form>
          </Form>
          <Button
            className="h-10 w-full"
            onClick={handleSubmit}
            disabled={isLoading || !form.formState.isValid}
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            {t('Save Changes')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SlippageModal;
