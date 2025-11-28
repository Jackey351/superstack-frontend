/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useState } from 'react';
import StarLogo from '@/public/star_fill.svg';
import Link from 'next/link';
import ChangePercent from '../ChangePercent';
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';
import { FavoriteCoin, getFavoriteCoins } from '@/api/favoriteCoins';

const FavoriteBar = () => {
  const [currency, setCurrency] = useState<'percent' | 'usd'>('percent');
  const [favoriteCoins, setFavoriteCoins] = useState<FavoriteCoin[]>([]);

  useEffect(() => {
    getFavoriteCoins().then((res) => {
      setFavoriteCoins(res);
    });
  }, []);

  return (
    <div className="border-dark-900 flex h-8 flex-[0_0_28px] items-center border-b pr-4.5 pl-3 text-xs md:flex-[0_0_36px]">
      <button className="">
        <StarLogo className="text-brand-yellow size-4" />
      </button>
      <div className="mr-6 ml-3 flex flex-1 items-center gap-5 overflow-x-auto">
        {favoriteCoins.map((coin, index) => (
          <Link
            key={index}
            href={`/spot/${coin.coin_mint}`}
            className="flex shrink-0 items-center gap-1"
          >
            <img
              src={coin.image}
              alt={coin.name}
              className="size-3.5 rounded-full"
            />
            <span className="text-slate-50">{coin.symbol}</span>
            {currency === 'percent' && (
              <ChangePercent percent={coin.change_percentage} />
            )}
            {currency === 'usd' && (
              <span
                className={cn(
                  coin.change_usd > 0 ? 'text-green-400' : 'text-red-400',
                )}
              >
                ${coin.change_usd}
              </span>
            )}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button
          className={cn(
            'cursor-pointer text-xs transition-colors duration-200',
            currency === 'usd'
              ? 'text-slate-50'
              : 'text-slate-500 hover:text-slate-50',
          )}
          onClick={() => setCurrency('usd')}
        >
          $
        </button>
        <Separator orientation="vertical" className="bg-dark-500 h-4!" />
        <button
          className={cn(
            'cursor-pointer text-xs transition-colors duration-200',
            currency === 'percent'
              ? 'text-slate-50'
              : 'text-slate-500 hover:text-slate-50',
          )}
          onClick={() => setCurrency('percent')}
        >
          %
        </button>
      </div>
    </div>
  );
};

export default FavoriteBar;
