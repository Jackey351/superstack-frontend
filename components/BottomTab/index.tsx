import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { FC } from 'react';
import { motion } from 'framer-motion';

const BottomTab: FC<{
  tabs: string[];
  activeTab: string;
  onChange: (tab: string) => void;
  className?: string;
}> = ({ tabs, activeTab, onChange, className }) => {
  const t = useTranslations();

  return (
    <div
      className={cn(
        'border-dark-900 border-white-200 relative z-0 flex h-15 flex-[0_0_60px] items-center justify-center gap-0 border-t bg-[hsl(220,40%,3%)]',
        className,
      )}
    >
      {tabs.map((tab, index) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={cn(
            'bg-white-300 relative flex h-15 flex-1 items-center justify-center text-base transition-colors duration-200 hover:text-slate-50',
            activeTab === tab ? 'text-slate-50' : 'text-slate-500',
            index !== 0 && 'border-l-white-100 border-l',
          )}
          style={{ zIndex: activeTab === tab ? 1 : 0 }}
        >
          {t(tab)}
          {activeTab === tab && (
            <motion.div
              className="absolute top-0 right-0 left-0 h-0.5 bg-slate-50"
              layoutId="activeBottomTabLine"
              style={{
                originY: '0px',
              }}
              initial={false}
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
  );
};

export default BottomTab;
