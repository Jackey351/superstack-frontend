import { FC } from 'react';

interface EmptyProps {
  title?: string;
  description?: string;
}

const TokenTableEmptyPlaceholder: FC<EmptyProps> = ({
  title = 'No results found',
  description = 'Try adjusting search and try again',
}) => {
  return (
    <div className="relative flex h-full flex-col">
      <div
        className={`absolute inset-0 flex h-[156px] flex-col items-center justify-center gap-2 overflow-hidden`}
      >
        <div className="text-sm">{title}</div>
        <div className="text-xs text-slate-500">{description}</div>
      </div>
    </div>
  );
};

export default TokenTableEmptyPlaceholder;
