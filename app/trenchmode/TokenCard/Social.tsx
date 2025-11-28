import React, { FC } from 'react';
import TwitterIcon from '@/public/twitter.svg';
import TelegramIcon from '@/public/telegram.svg';
import WebsiteIcon from '@/public/earth.svg';
import Link from 'next/link';
import { formatTimeElapsed } from '@/lib/utils';
// import CampaignIcon from '@/public/campaign.svg';
import SearchIcon from '@/public/search.svg';
// import TweetIcon from '@/public/search_round.svg';

const Social: FC<{
  creationTime?: number;
  website?: string | null;
  telegram?: string | null;
  twitter?: string | null;
  tokenMint?: string | null;
}> = ({ creationTime, website, telegram, twitter, tokenMint }) => {
  return (
    <div className="flex items-center gap-2">
      {/* {row.tweet && (
      <Link href={row.tweet} target="_blank">
        <TweetIcon className="size-4 text-slate-500" />
      </Link>
    )} */}
      {creationTime && (
        <span className="text-xs text-slate-500">
          {formatTimeElapsed(creationTime * 1000)}
        </span>
      )}
      {website && (
        <Link
          href={website}
          target="_blank"
          onClick={(e) => e.stopPropagation()}
        >
          <WebsiteIcon className="size-4 text-slate-500 transition-colors duration-200 hover:text-slate-50" />
        </Link>
      )}
      {telegram && (
        <Link
          href={telegram}
          target="_blank"
          onClick={(e) => e.stopPropagation()}
        >
          <TelegramIcon className="size-3 text-slate-500 transition-colors duration-200 hover:text-slate-50" />
        </Link>
      )}
      {twitter && (
        <Link
          href={twitter}
          target="_blank"
          onClick={(e) => e.stopPropagation()}
        >
          <TwitterIcon className="size-4.5 text-slate-500 transition-colors duration-200 hover:text-slate-50" />
        </Link>
      )}
      {tokenMint && (
        <Link
          href={`https://x.com/search?q=${tokenMint}`}
          target="_blank"
          onClick={(e) => e.stopPropagation()}
        >
          <SearchIcon className="size-3.5 text-slate-500 transition-colors duration-200 hover:text-slate-50" />
        </Link>
      )}
    </div>
  );
};

export default Social;
