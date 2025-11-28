import React, { FC, useCallback, useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
// import TokenInfo from './TokenInfo';
import ConfigureAmount from './ConfigureAmount';
import LimitPrice from './LimitPrice';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { Form } from '../ui/form';
import { cn } from '@/lib/utils';
import SubmitButton from './SubmitButton';
import SL from './SL';
import TP from './TP';
import { resetableDefaultValues } from '@/services/OrderService/formSchema';

const EditTPSLModal: FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
}> = ({ open, onOpenChange, trigger }) => {
  const [isOpen, setIsOpen] = useState(open);
  const { form } = useOrderService();

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      onOpenChange?.(open);
      if (!open) {
        form.reset({
          ...form.getValues(),
          ...resetableDefaultValues,
        });
      }
    },
    [form, onOpenChange],
  );
  const handleClose = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  useEffect(() => {
    setIsOpen(open);
  }, [open]);

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="bg-white-100-gradient border-white-200 max-w-[400px]! gap-5 px-4 pt-5 pb-4 backdrop-blur-[50px]">
        <DialogHeader>
          <DialogTitle className="flex justify-center text-base font-normal">
            Edit TP/SL
          </DialogTitle>
          <DialogDescription className="hidden">
            Edit the TPSL for the selected position.
          </DialogDescription>
        </DialogHeader>
        <div className={cn('flex flex-col gap-3', '[&+button]:top-5')}>
          <Form {...form}>
            <form className="flex flex-col gap-3 text-xs">
              {/* <div className="text-xs text-slate-500">TP/SL</div> */}
              <TP />
              <SL />
              <div className="flex flex-col gap-2">
                <ConfigureAmount />
                <LimitPrice />
              </div>
            </form>
          </Form>
          <SubmitButton onClose={handleClose} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditTPSLModal;
