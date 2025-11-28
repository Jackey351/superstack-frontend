'use client';

import { PerpCategories } from '@/api/perps';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

const Category = () => {
  const t = useTranslations();

  const categoryOptions: { value: PerpCategories; label: string }[] = useMemo(
    () => [
      { value: PerpCategories.ALL, label: t('All') },
      { value: PerpCategories.AI, label: t('AI') },
      { value: PerpCategories.DEFI, label: t('DeFi') },
      { value: PerpCategories.GAMING, label: t('Gaming') },
      { value: PerpCategories.LAYER1, label: t('Layer 1') },
      { value: PerpCategories.LAYER2, label: t('Layer 2') },
      { value: PerpCategories.MEME, label: t('Meme') },
    ],
    [t],
  );

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || PerpCategories.ALL;

  const handleCategoryChange = (category: string) => {
    if (category === PerpCategories.ALL) {
      router.push(pathname);
    } else {
      router.push(`${pathname}?tab=${category}`);
    }
  };

  return (
    <>
      {/* Desktop Tabs */}
      <div className="hidden items-center gap-2 md:flex">
        {categoryOptions.map((option) => (
          <div
            key={option.value}
            className={cn(
              'cursor-pointer rounded-md px-3 py-1.5 text-sm transition-colors',
              currentTab === option.value
                ? 'bg-brand-primary/15 text-brand-primary font-medium'
                : 'text-slate-500 hover:text-slate-300',
            )}
            onClick={() => handleCategoryChange(option.value)}
          >
            {option.label}
          </div>
        ))}
      </div>

      {/* Mobile Select */}
      <div className="flex items-center gap-2 md:hidden">
        <Select value={currentTab} onValueChange={handleCategoryChange}>
          <SelectTrigger
            className={cn(
              'bg-white-100-gradient border-white-100 !h-8 rounded-md py-0 focus-visible:ring-0',
            )}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="w-40" align="start" sideOffset={3}>
            {categoryOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="py-2"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
};

export default Category;
