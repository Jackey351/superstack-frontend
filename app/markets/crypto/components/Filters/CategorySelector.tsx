import {
  useFilterCustom,
  useSearchFilterCustom,
} from '@/components/CustomFilters/atoms';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  { label: 'All', value: 'all' },
  { label: 'Layer 1', value: 'layer1' },
  { label: 'Defi', value: 'defi' },
  { label: 'RWA', value: 'rwa' },
  { label: 'Stablecoin', value: 'stablecoin' },
  { label: 'Meme', value: 'memes' },
];

export const CategorySelector = ({
  isSearch,
  className,
}: {
  isSearch?: boolean;
  className?: string;
}) => {
  const [filterCustom, setFilterCustom] = useFilterCustom();
  const [searchFilterCustom, setSearchFilterCustom] = useSearchFilterCustom();
  const currentCategory = (isSearch ? searchFilterCustom : filterCustom).spots
    .category;
  const currentLabel =
    CATEGORIES.find((c) => c.value === currentCategory)?.label ?? 'All';

  return (
    <Select
      value={currentCategory}
      onValueChange={(value) => {
        if (isSearch) {
          setSearchFilterCustom({
            ...searchFilterCustom,
            spots: {
              ...searchFilterCustom.spots,
              category: value,
            },
          });
        } else {
          setFilterCustom({
            ...filterCustom,
            spots: {
              ...filterCustom.spots,
              category: value,
            },
          });
        }
      }}
    >
      <SelectTrigger
        className={cn(
          'bg-white-300 border-white-200 data-[state=open]:bg-white-300 focus-visible:bg-white-300 !h-8 rounded-lg outline-none hover:bg-white/8 focus:ring-0 focus-visible:ring-0',
          className,
        )}
      >
        <SelectValue>{currentLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent align="center" sideOffset={3} className="duration-200">
        {CATEGORIES.map((category) => (
          <SelectItem
            key={category.value}
            value={category.value}
            className="py-2"
          >
            {category.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
