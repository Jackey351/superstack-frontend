import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import React, { FC } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';

const SizeTypeSelect: FC = () => {
  const { tradingToken, form } = useOrderService();
  const sizeType = form.watch('sizeType');

  const trigger = (
    <span className="bg-transparent text-lg">
      {sizeType === 'usd' ? 'USD' : tradingToken.displaySymbol}
    </span>
  );

  return (
    <Select
      onValueChange={(value) =>
        form.setValue('sizeType', value as 'usd' | 'token')
      }
      value={sizeType}
    >
      <SelectTrigger className="h-5! border-none bg-transparent! p-0! focus-visible:ring-0 focus-visible:outline-none">
        {trigger}
      </SelectTrigger>
      <SelectContent align="end">
        <SelectItem value="usd" className="flex items-center">
          <span className="bg-transparent text-sm">USD</span>
        </SelectItem>
        <SelectItem value="token">
          <span className="bg-transparent text-sm">
            {tradingToken.displaySymbol}
          </span>
        </SelectItem>
      </SelectContent>
    </Select>
  );
};

export default SizeTypeSelect;
