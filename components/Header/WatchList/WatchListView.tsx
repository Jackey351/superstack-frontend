/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

interface WatchlistToken {
  id: string;
  name: string;
  address: string;
  marketCap: string;
  volume: string;
  liquidity: string;
  icon?: string;
}

const WatchListView = () => {
  const [tokens, setTokens] = useState<WatchlistToken[]>([
    {
      id: '1',
      name: 'xxxx Main',
      address: 'CVXW..fVx1...',
      marketCap: '$2.23M',
      volume: '$548K',
      liquidity: '$69.4K',
    },
    {
      id: '2',
      name: 'xxxx Main',
      address: 'CVXW..fVx1...',
      marketCap: '$2.23M',
      volume: '$548K',
      liquidity: '$69.4K',
    },
    {
      id: '3',
      name: 'xxxx Main',
      address: 'CVXW..fVx1...',
      marketCap: '$2.23M',
      volume: '$548K',
      liquidity: '$69.4K',
    },
    {
      id: '4',
      name: 'xxxx Main',
      address: 'CVXW..fVx1...',
      marketCap: '$2.23M',
      volume: '$548K',
      liquidity: '$69.4K',
    },
  ]);

  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  const handleRemoveToken = (id: string) => {
    setTokens(tokens.filter((token) => token.id !== id));
  };

  return (
    <div className="overflow-x-auto [&+button>svg]:size-6! [&+button>svg]:text-white">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/10 text-[#999]">
            <th className="h-10 pl-4 text-left text-base font-normal">Token</th>
            <th className="h-10 text-left text-base font-normal">Market Cap</th>
            <th
              className="h-10 cursor-pointer text-left text-base font-normal"
              onClick={() => handleSort('volume')}
            >
              <div className="flex items-center">
                1h Volume
                {sortColumn === 'volume' &&
                  (sortDirection === 'asc' ? (
                    <ChevronDown className="ml-1 h-4 w-4" />
                  ) : (
                    <ChevronUp className="ml-1 h-4 w-4" />
                  ))}
              </div>
            </th>
            <th className="h-10 text-left text-base font-normal">Liquidity</th>
            <th className="h-10 pr-4 text-right text-base font-normal">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((token) => (
            <tr
              key={token.id}
              className="border-b border-white/10 hover:bg-gray-800/50"
            >
              <td className="p-4">
                <div className="flex items-center">
                  <div className="relative mr-3">
                    <div className="w-10rounded-md flex h-10 items-center justify-center overflow-hidden">
                      {token.icon ? (
                        <img
                          src={token.icon || '/placeholder.svg'}
                          alt={token.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src="/placeholder.svg?height=40&width=40"
                          alt={token.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-gray-900">
                      <div className="h-3 w-3 rounded-full bg-emerald-400"></div>
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-white">{token.name}</div>
                    <div className="text-sm text-gray-400">{token.address}</div>
                  </div>
                </div>
              </td>
              <td className="p-4 text-white">{token.marketCap}</td>
              <td className="p-4 text-white">{token.volume}</td>
              <td className="p-4 text-white">{token.liquidity}</td>
              <td className="p-4 text-right">
                <button
                  onClick={() => handleRemoveToken(token.id)}
                  className="text-brand-primary hover:text-brand-primary/80"
                  aria-label="Remove from watchlist"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default WatchListView;
