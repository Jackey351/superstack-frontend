import React from 'react';
import { usePNLShareContext } from './context';
import ImageUploader from './ImageUploader';
import BackgroundImageCandidate from './BackgroundImageCandidate';

const BackgroundSelect = () => {
  const { backgroundList } = usePNLShareContext();

  return (
    <div className="flex w-full items-center justify-between gap-2.5 overflow-x-hidden">
      <div className="flex flex-1 items-center justify-start gap-2.5 overflow-x-auto pb-2">
        {backgroundList.map((item) => (
          <BackgroundImageCandidate key={item.image} data={item} />
        ))}
      </div>
      <ImageUploader />
    </div>
  );
};

export default BackgroundSelect;
