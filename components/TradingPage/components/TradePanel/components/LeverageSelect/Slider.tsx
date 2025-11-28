import React from 'react';
import { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form';
import SliderBase from '@/components/Slider';

function Slider<T extends FieldValues>({
  form,
  maxLeverage,
  name,
  onChange,
  onValueCommit,
  onThumbPointUp,
}: {
  form: UseFormReturn<T>;
  maxLeverage: number;
  name: FieldPath<T>;
  onChange: (value: number) => void;
  onValueCommit?: (value: number) => void;
  onThumbPointUp?: () => void;
}) {
  let tracks: number[] = [0, maxLeverage];

  switch (maxLeverage) {
    case 3: {
      tracks = [1, 2, 3];
      break;
    }
    case 5: {
      tracks = [1, 2, 3, 4, 5];
      break;
    }
    case 10: {
      tracks = [1, 2, 4, 6, 8, 10];
      break;
    }
    case 15: {
      tracks = [1, 5, 10, 15];
      break;
    }
    case 20: {
      tracks = [1, 5, 10, 15, 20];
      break;
    }
    case 25: {
      tracks = [1, 5, 10, 15, 20, 25];
      break;
    }
    case 40: {
      tracks = [1, 10, 20, 30, 40];
      break;
    }
    default: {
      tracks = [1, maxLeverage];
    }
  }

  return (
    <SliderBase
      form={form}
      name={name}
      min={1}
      max={maxLeverage}
      step={1}
      tracks={tracks}
      renderTrack={(track) => <div>{track}x</div>}
      onValueChange={(value) => {
        onChange(value[0]);
      }}
      onValueCommit={(value) => {
        onValueCommit?.(value[0]);
      }}
      onThumbPointUp={onThumbPointUp}
    />
  );
}

export default Slider;
