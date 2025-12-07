import { ArrowUpDown } from 'lucide-react';
import React, { FC } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';

const SizeTypeSelect: FC = () => {
  const { tradingToken, form } = useOrderService();
  const sizeType = form.watch('sizeType');

  const handleToggle = () => {
    form.setValue('sizeType', sizeType === 'usd' ? 'token' : 'usd');
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="group flex cursor-pointer items-center gap-1 bg-transparent text-lg text-slate-50 ring-0 transition-colors duration-200 hover:text-slate-50 focus-visible:outline-none"
    >
      <span>{sizeType === 'usd' ? 'USD' : tradingToken.displaySymbol}</span>
      <ArrowUpDown className="size-3.5 text-slate-500 transition-colors duration-200 group-hover:text-slate-50" />
    </button>
  );
};

export default SizeTypeSelect;
