import React, { FC } from 'react';
import { Button } from '@/components/ui/button';

const Balance: FC<{
  onClick: () => void;
}> = ({ onClick }) => {
  return (
    <Button
      type="button"
      variant="blue"
      size="sm"
      className="h-4 rounded-sm px-1.5 text-[10px]"
      onClick={onClick}
    >
      Max
    </Button>
  );
};

export default Balance;
