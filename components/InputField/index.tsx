import { cn } from '@/lib/utils';
import { Input } from '../ui/input';

const InputField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  error?: string;
  onBlur?: () => void;
  showLableIfHasValue?: boolean;
  className?: string;
}> = ({
  label,
  value,
  onChange,
  readOnly,
  error,
  onBlur,
  showLableIfHasValue = true,
  className,
}) => (
  <div className={cn('relative', className)}>
    {showLableIfHasValue && value && (
      <div className="absolute top-[10px] left-4 text-[10px] text-slate-500">
        {label}
      </div>
    )}
    <Input
      placeholder={label}
      className={`h-13 rounded-lg ${error ? '!border-red-100' : '!border-white/5'} selection:bg-brand-primary/30 bg-[#0C0D0DB2] px-4 py-[14px] text-sm text-slate-50 selection:text-slate-50 ${
        showLableIfHasValue && value ? 'pt-7' : ''
      }`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      readOnly={readOnly}
      onBlur={onBlur}
      onKeyDown={(e) => e.stopPropagation()}
    />
    {error && <div className="mt-1 px-1 text-xs text-red-100">{error}</div>}
  </div>
);

export default InputField;
