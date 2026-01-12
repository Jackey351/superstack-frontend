'use client';

import { cn } from '@/lib/utils';
import { FC } from 'react';
import { TradingTableInner, TradingTableInnerProps } from './TradingTableInner';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TableVirtual } from './TableVirtual';
import { TradingTableInnerVirtualList } from './TradingTableInnerVirtualList';

const TradingTable: FC<
  {
    tabList?: string[];
    activeTab?: string;
    setActiveTab?: (tab: string) => void;
    renderTabContent?: (tab: string) => React.ReactNode;
    className?: string;
    useOuterScroll?: boolean;
    extraContent?: React.ReactNode;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onRowClick?: (row: any) => void;
    selectedRowIds?: string[];
    setSelectedRowIds?: (ids: string[]) => void;
  } & TradingTableInnerProps
> = ({
  tabList,
  activeTab,
  setActiveTab,
  renderTabContent,
  className,
  extraContent,
  useOuterScroll,
  onRowClick,
  selectedRowIds,
  setSelectedRowIds,
  ...innerProps
}) => {
  const t = useTranslations();

  return (
    <div
      className={cn(
        'border-white-200 bg-card-gradient flex h-full w-full flex-col overflow-hidden rounded-xl border',
        className,
      )}
    >
      <div className="w-full overflow-hidden border-b border-white/4">
        <div className="flex items-center justify-between gap-4 overflow-hidden pr-2 md:pr-4">
          {tabList && setActiveTab && (
            <div className="relative hidden items-center overflow-x-auto md:flex">
              {tabList.map((tab) => (
                <button
                  key={tab}
                  className={`relative h-10 cursor-pointer px-4 text-sm whitespace-nowrap transition-colors duration-200 hover:text-slate-50 ${
                    activeTab === tab ? 'text-slate-50' : 'text-slate-400'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {renderTabContent ? renderTabContent(tab) : t(tab)}
                  {activeTab === tab && (
                    <motion.div
                      className="absolute right-0 bottom-0 left-0 h-px bg-slate-50"
                      layoutId="activeTradingTableTabLine"
                      style={{
                        originY: '0px',
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 30,
                        mass: 0.5,
                      }}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
          {activeTab && setActiveTab && (
            <Select value={activeTab} onValueChange={setActiveTab}>
              <SelectTrigger
                className={cn(
                  'md:hidden',
                  'bg-transparent! py-0! pr-2! pl-3!',
                  'rounded-none! border-0!',
                  'focus-within:ring-0!',
                )}
              >
                <SelectValue placeholder="Select a tab" />
              </SelectTrigger>
              {tabList && (
                <SelectContent>
                  {tabList.map((tab) => (
                    <SelectItem key={tab} value={tab}>
                      {renderTabContent ? renderTabContent(tab) : t(tab)}
                    </SelectItem>
                  ))}
                </SelectContent>
              )}
            </Select>
          )}
          {extraContent}
        </div>
      </div>
      <div className="w-full flex-1 overflow-hidden">
        {useOuterScroll ? (
          <TableVirtual
            {...innerProps}
            activeTab={activeTab}
            onRowClick={onRowClick}
            selectedRowIds={selectedRowIds}
            setSelectedRowIds={setSelectedRowIds}
          />
        ) : innerProps.isVirtualList ? (
          <TradingTableInnerVirtualList
            {...innerProps}
            activeTab={activeTab}
            onRowClick={onRowClick}
            selectedRowIds={selectedRowIds}
            setSelectedRowIds={setSelectedRowIds}
          />
        ) : (
          <TradingTableInner
            {...innerProps}
            activeTab={activeTab}
            onRowClick={onRowClick}
            selectedRowIds={selectedRowIds}
            setSelectedRowIds={setSelectedRowIds}
          />
        )}
      </div>
    </div>
  );
};

export default TradingTable;
