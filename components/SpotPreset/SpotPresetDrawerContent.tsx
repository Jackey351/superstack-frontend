import React, { FC, useCallback, useState } from 'react';
import { spotPresetFormSchema, SpotPresetSide } from './formSchema';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Form } from '@/components/ui/form';
// import QuickInput from './QuickInput';
import Presets from './Presets';
import PresetsSwitch from './PresetSwitch';

const SpotPresetDrawerContent: FC<{
  form: ReturnType<typeof useForm<z.infer<typeof spotPresetFormSchema>>>;
  handleSave: (values: z.infer<typeof spotPresetFormSchema>) => void;
  side: SpotPresetSide;
  defaultTab?: 'spot' | 'perps';
}> = ({ form, handleSave, side, defaultTab = 'spot' }) => {
  const [currentTab, setCurrentTab] = useState<'spot' | 'perps'>(defaultTab);
  const [tradeSide, setTradeSide] = useState<SpotPresetSide>(side);

  const handleSubmit = useCallback(() => {
    handleSave(form.getValues());
  }, [form, handleSave]);

  return (
    <Form {...form}>
      <form className="flex flex-1 flex-col pb-2" onSubmit={handleSubmit}>
        <PresetsSwitch
          side={tradeSide}
          form={form}
          onSideChange={setTradeSide}
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
        />
        <Presets
          side={tradeSide}
          form={form}
          onSubmit={handleSubmit}
          isPerps={currentTab === 'perps'}
        />
        {/* <QuickInput
          side={tradeSide}
          form={form}
          onSubmit={handleSubmit}
          isPerps={currentTab === 'perps'}
        /> */}
      </form>
    </Form>
  );
};

export default SpotPresetDrawerContent;
