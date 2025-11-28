import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { IOrderServiceContext } from '@/services/OrderService/types';
import { Loader2, X } from 'lucide-react';
import React, { FC, useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

const CancelOrderButton: FC<{
  isLoading: boolean;
  params: Parameters<IOrderServiceContext['cancelOrder']>[0];
}> = ({ isLoading, params }) => {
  const [loading, setLoading] = useState(false);
  const { cancelOrder } = useOrderService();

  const handleClosePosition = useCallback(async () => {
    setLoading(true);
    try {
      await cancelOrder(params);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, [cancelOrder, params]);

  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading]);

  return (
    <div className="flex items-center justify-end px-3">
      {loading ? (
        <Loader2 className="size-4 animate-spin text-red-500" />
      ) : (
        <X
          className="size-4 cursor-pointer text-slate-400 transition-colors duration-200 hover:text-red-500"
          onClick={handleClosePosition}
        />
      )}
    </div>
  );
};

export default CancelOrderButton;
