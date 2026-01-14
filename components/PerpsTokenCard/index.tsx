import { FC } from 'react';
import TokenCard from './TokenCard';

const PerpsTokenCard: FC<{
  name?: string;
  chain?: string;
  displaySymbol?: string;
  maxLeverage?: number;
  marketName?: string;
  onClick?: () => void;
  classname?: string;
  imageUrl?: string;
  showAddToWatchlist?: boolean;
  showDropdownIcon?: boolean;
}> = ({
  name,
  displaySymbol,
  maxLeverage,
  chain,
  marketName,
  onClick,
  classname,
  imageUrl,
  showAddToWatchlist = true,
  showDropdownIcon = false,
}) => {
  return (
    <div
      className={`flex items-center gap-2 ${onClick ? 'cursor-pointer' : ''} ${classname}`}
      onClick={onClick}
    >
      <TokenCard
        showAddToWatchlist={showAddToWatchlist}
        chain={chain}
        name={name}
        displaySymbol={displaySymbol}
        maxLeverage={maxLeverage}
        marketName={marketName}
        imageUrl={imageUrl}
        showDropdownIcon={showDropdownIcon}
      />
    </div>
  );
};

export default PerpsTokenCard;
