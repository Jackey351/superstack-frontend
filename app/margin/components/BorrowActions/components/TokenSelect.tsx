/* eslint-disable @next/next/no-img-element */
import React, { FC } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';

const TokenSelect: FC<{
  availableTokens: AccountToken[];
  selectedToken: AccountToken | undefined;
  setSelectedToken: (tokenId: string) => void;
}> = ({ availableTokens, selectedToken, setSelectedToken }) => {
  return (
    <Select
      onValueChange={(value) => {
        if (value) {
          setSelectedToken(value);
        }
      }}
      value={selectedToken?.id ?? ''}
    >
      <SelectTrigger className="h-auto! border-none bg-transparent! p-0! focus-visible:ring-0 focus-visible:outline-none">
        <span className="flex items-center justify-end gap-1 text-lg">
          <img
            src={selectedToken?.imageUrl}
            alt={selectedToken?.name}
            className="size-4"
          />
          {selectedToken?.name}{' '}
        </span>
      </SelectTrigger>
      <SelectContent align="end">
        {availableTokens.map((token) => (
          <SelectItem
            key={token.id}
            value={token.id}
            className="flex items-center justify-end gap-1"
          >
            {token.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default TokenSelect;
