import React from 'react';
import Share2Icon from '@/public/share2.svg';
import PoolSelect from './PoolSelect';
import { Button } from '@/components/ui/button';
import TokenShare from '@/components/TokenShare';

const ExtraInfo = () => {
  // const handleCopyLink = () => {
  //   navigator.clipboard.writeText(window.location.href);
  //   toast.success('Link copied successfully');
  // };

  return (
    <div className="ml-auto flex items-center gap-2">
      <PoolSelect />
      <TokenShare
        type="coin"
        trigger={
          <Button variant="blue" size="icon" className="h-8 w-8 rounded-md">
            <Share2Icon className="size-4" />
          </Button>
        }
      />
    </div>
  );
};

export default ExtraInfo;
