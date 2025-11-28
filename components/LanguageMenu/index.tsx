'use client';

import { useLocale } from 'next-intl';
import { useTransition } from 'react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { Globe } from 'lucide-react';
import { setUserLocale } from '../../i18n/local';
import { Locale } from '../../i18n/config';
import { cn } from '@/lib/utils';

interface Language {
  code: 'en' | 'zh' | 'ko';
  name: string;
  flag: string;
}

const languages: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
];

export default function LanguageMenu() {
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();

  // const currentLanguage =
  //   languages.find((lang) => lang.code === locale) || languages[0];

  const handleLanguageChange = (value: string) => {
    const locale = value as Locale;
    startTransition(() => {
      setUserLocale(locale);
    });
  };

  return (
    <Select
      value={locale}
      onValueChange={handleLanguageChange}
      disabled={isPending}
    >
      <SelectTrigger
        hideChevron
        className={cn(
          'flex size-9 items-center justify-center rounded-md px-0 py-0 text-sm md:size-8 md:h-8!',
          'bg-white-300 border-white-200 border hover:bg-white/8',
        )}
      >
        <div className="group flex items-center gap-1.5">
          <Globe className="h-4! w-4! text-inherit transition-colors duration-200 group-hover:text-slate-50 sm:h-3.5! sm:w-3.5! sm:pb-0" />
          {/* <span className="text-base sm:text-sm uppercase group-hover:text-slate-50">
            {currentLanguage.code}
          </span> */}
        </div>
      </SelectTrigger>
      <SelectContent
        className="[&_[data-radix-select-viewport]]:p-0.5"
        align="center"
      >
        <SelectGroup>
          {languages.map((language) => (
            <SelectItem
              className="flex w-28 items-center px-2 py-2"
              key={language.code}
              value={language.code}
            >
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-sm">{language.flag}</span>
                <span className="text-base sm:text-sm">{language.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
