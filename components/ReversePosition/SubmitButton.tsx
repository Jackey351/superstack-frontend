import React, { FC, useCallback, useState } from 'react';
import { Button } from '../ui/button';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

const SubmitButton: FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const t = useTranslations();
  const [isLoading, setIsLoading] = useState(false);
  const { placeMarketOrder, isLongOrder } = useOrderService();

  const handleSubmit = useCallback(async () => {
    try {
      setIsLoading(true);
      await placeMarketOrder();
      onClose();
      toast.success(t('Reverse position order placed successfully'));
    } catch (error) {
      console.error(error);
      toast.error(String(error));
    } finally {
      setIsLoading(false);
    }
  }, [placeMarketOrder, onClose, t]);

  const buttonText = isLongOrder ? t('Long') : t('Short');
  const buttonVariant = isLongOrder ? 'green' : 'red';

  return (
    <Button
      onClick={handleSubmit}
      disabled={isLoading}
      variant={buttonVariant}
      className="h-10 w-full rounded-full py-0 text-base font-medium text-black"
    >
      {isLoading && <Loader2 className="size-4 animate-spin" />}
      {buttonText}
    </Button>
  );
};

export default SubmitButton;
