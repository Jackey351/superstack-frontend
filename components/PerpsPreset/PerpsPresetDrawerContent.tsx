import React, { FC, useCallback } from 'react';
import { perpsPresetFormSchema } from './formSchema';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Form } from '@/components/ui/form';
import QuickInput from './QuickInput';

const PerpsPresetDrawerContent: FC<{
  form: ReturnType<typeof useForm<z.infer<typeof perpsPresetFormSchema>>>;
  handleSave: (values: z.infer<typeof perpsPresetFormSchema>) => void;
}> = ({ form, handleSave }) => {
  // const handleReset = useCallback(
  //   (e: React.MouseEvent) => {
  //     e.preventDefault();
  //     e.stopPropagation();
  //     form.reset(DEFAULT_SETTINGS.perpsPresets);
  //   },
  //   [form],
  // );

  // const handleClickSave = useCallback(
  //   (e: React.MouseEvent) => {
  //     e.preventDefault();
  //     e.stopPropagation();
  //     form.handleSubmit(handleSave)();
  //   },
  //   [form, handleSave],
  // );
  const handleSubmit = useCallback(() => {
    form.handleSubmit(handleSave)();
  }, [form, handleSave]);

  return (
    <Form {...form}>
      <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
        <QuickInput form={form} onSubmit={handleSubmit} />
        {/* <div className="mt-auto flex basis-15 items-center gap-2 border-t px-3">
          <Button variant="secondary" className="flex-1 rounded-md" onClick={handleReset}>
            Reset
          </Button>
          <Button className="flex-1 rounded-md" onClick={handleClickSave}>
            Save
          </Button>
        </div> */}
      </form>
    </Form>
  );
};

export default PerpsPresetDrawerContent;
