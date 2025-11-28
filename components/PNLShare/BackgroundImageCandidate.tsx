/* eslint-disable @next/next/no-img-element */
import React, { FC, useEffect, useState } from 'react';
import { usePNLShareContext } from './context';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import CancelIcon from '@/public/cancel.svg';

const BackgroundImageCandidate: FC<{
  data: {
    image: string;
    imagePath: string;
    isDefault: boolean;
  };
}> = ({ data }) => {
  const { background, setBackground, onDeleteImage } = usePNLShareContext();
  const [bgImage, setBgImage] = useState<HTMLImageElement>();

  useEffect(() => {
    if (data?.image) {
      const img = new Image();
      img.src = data.isDefault
        ? data.image
        : `/api/image-proxy?url=${encodeURIComponent(data.image)}`;
      img.onload = () => {
        setBgImage(img);
      };
    }
  }, [data]);

  return (
    <div
      key={data.image}
      className={cn(
        'relative flex cursor-pointer items-center justify-center',
        'rounded-lg border-1 border-transparent',
        'mt-3 size-10 flex-[0_0_40px] md:size-25 md:flex-[0_0_100px]',
        {
          'border-brand-primary': data.image === background?.image,
          'border-transparent': data.image !== background?.image,
          'hover:[&_.closebtn]:block': true,
        },
      )}
      onClick={() => setBackground(data)}
    >
      {bgImage?.src ? (
        <img
          src={bgImage.src}
          alt="background"
          className="aspect-square h-full w-full rounded-lg object-cover object-right"
        />
      ) : (
        <div className="bg-dark-900 flex size-full items-center justify-center rounded-lg">
          <Loader2 className="text-brand-primary animate-spin" />
        </div>
      )}
      {!data.isDefault && (
        <CancelIcon
          className={cn(
            'closebtn absolute -top-1.5 -right-1.5 hidden size-5 cursor-pointer transition-colors duration-200',
            {
              'text-slate-300': true,
              'hover:text-red-500': true,
            },
          )}
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            onDeleteImage(data.image);
          }}
        />
      )}
    </div>
  );
};

export default BackgroundImageCandidate;
