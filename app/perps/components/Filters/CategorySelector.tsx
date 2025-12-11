import { useFilterCustom } from '@/components/CustomFilters/atoms';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  { label: 'All', value: 'all' },
  // { label: 'Majors', value: 'majors' },
  { label: 'Defi', value: 'defi' },
  { label: 'Layer 1', value: 'layer1' },
  { label: 'Layer 2', value: 'layer2' },
  { label: 'Meme', value: 'meme' },
  { label: 'The Dogs', value: 'the dogs' },
  { label: 'AI', value: 'ai' },
];

export const CategorySelector = () => {
  const [filterCustom, setFilterCustom] = useFilterCustom();
  const currentCategory = filterCustom.perps.category;

  return (
    <div className="ml-2 flex items-center gap-1">
      {CATEGORIES.map((category) => (
        <button
          key={category.value}
          onClick={() =>
            setFilterCustom({
              ...filterCustom,
              perps: {
                ...filterCustom.perps,
                category: category.value,
              },
            })
          }
          className={cn(
            'h-8 cursor-pointer rounded-[8px] border border-transparent px-3 text-sm text-slate-500 transition-colors',
            currentCategory === category.value &&
              'text-blue border-[#0092FF]/5 bg-[#0092FF]/15',
          )}
        >
          {category.label}
        </button>
      ))}
    </div>
  );
};
