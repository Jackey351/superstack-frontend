import { ReactElement } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

const SelectField: React.FC<{
  label?: string;
  value: string;
  showTitle?: boolean;
  onChange: (value: string, label?: string, extra?: object) => void;
  options: Array<{ label: string; value: string; extra?: object }>;
  error?: string;
  onBlur?: () => void;
  selectTriggerClassName?: string;
  triggerText?: string | ReactElement;
  useLabelAsUniqueKey?: boolean;
}> = ({
  label,
  value,
  showTitle = false,
  onChange,
  options,
  error,
  onBlur,
  selectTriggerClassName,
  triggerText,
  useLabelAsUniqueKey,
}) => {
  return (
    <div className="relative">
      {showTitle && value && (
        <div className="absolute top-[10px] left-4 text-[10px] text-slate-500">
          {label}
        </div>
      )}
      <Select
        value={value}
        onValueChange={(v) => {
          if (useLabelAsUniqueKey) {
            const option = options.find((item) => item.label === v);
            onChange(option?.value ?? '', v, option?.extra);
          } else {
            onChange(v);
          }
        }}
      >
        <SelectTrigger
          className={`!h-13 w-full rounded-lg ${error ? '!border-red-100' : '!border-white/5'} bg-[#0C0D0DB2] px-3 py-[14px] pl-3.5 text-sm hover:bg-[#0C0D0DB2] ${
            showTitle && value ? 'pt-7 text-slate-50' : ''
          } ${!value && '!text-slate-500'} ${selectTriggerClassName}`}
          iconClassName={showTitle && value ? 'mb-3' : ''}
          onBlur={onBlur}
        >
          {triggerText ? (
            <span>{triggerText}</span>
          ) : (
            <SelectValue placeholder={label} />
          )}
        </SelectTrigger>
        <SelectContent
          side="bottom"
          align="start"
          sideOffset={4}
          className="max-h-60 max-w-[364px] overflow-y-auto [&_[data-slot='select-scroll-down-button']]:hidden [&_[data-slot='select-scroll-up-button']]:hidden"
        >
          {options.map((opt) => (
            <SelectItem
              key={opt.label}
              value={useLabelAsUniqueKey ? opt.label : opt.value}
            >
              {useLabelAsUniqueKey ? opt.label : opt.value}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <div className="mt-1 px-1 text-xs text-red-100">{error}</div>}
    </div>
  );
};

export default SelectField;
