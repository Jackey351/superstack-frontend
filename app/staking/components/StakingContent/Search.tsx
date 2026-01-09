import React, { FC } from 'react';
import { useTranslations } from 'next-intl';
import { SearchIcon } from 'lucide-react';

const Search: FC<{
  query: string;
  onChange: (query: string) => void;
}> = ({ query, onChange }) => {
  const t = useTranslations();

  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3">
      <SearchIcon className="size-4 text-slate-500" />
      <input
        placeholder={`${t('Search validators')}...`}
        className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
        value={query}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
};

export default Search;
