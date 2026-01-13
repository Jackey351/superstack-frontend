import { cn } from '@/lib/utils';
import { atom, useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { ChevronLeftIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMeasure } from 'react-use';
import PerpsOrderBook from '../OrderBook/PerpsOrderBook';
import { Statistics } from '../Statistics';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const ContainerVisibleAtom = atomWithStorage(
  'orderbook-container-visible',
  true,
);

const orderBookTabAtom = atom<'orderbook' | 'statistics'>('orderbook');

export const PerpsDataViewContainer = () => {
  const t = useTranslations();
  const [orderBookTab, setOrderBookTab] = useAtom(orderBookTabAtom);
  const [isOpen, setIsOpen] = useAtom(ContainerVisibleAtom);
  const [containerRef, { height: containerHeight }] =
    useMeasure<HTMLDivElement>();

  const [showContent, setShowContent] = useState(isOpen);
  const [isFirstRendered, setIsFirstRendered] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // When expanding, show content immediately
      setShowContent(true);
    }
    // When collapsing, content will be hidden via onAnimationComplete
  }, [isOpen]);

  useEffect(() => {
    setIsFirstRendered(true);
  }, []);

  if (!isFirstRendered) {
    return (
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          marginRight: isOpen ? 8 : 0,
        }}
      >
        <div
          className={cn(
            'flex items-center justify-center',
            'absolute top-1/2 -left-1.5 z-1 -translate-y-1/2',
            'h-6 w-3 rounded-full border-white/4 bg-white/10 backdrop-blur-[50px]',
            'cursor-pointer',
            containerHeight === 0 ? 'hidden' : '',
          )}
          style={{
            top: containerHeight / 2 + 18,
            transform: `translateX(${isOpen ? '0px' : '-8px'}) translateY(-50%)`,
          }}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <ChevronLeftIcon
            className={cn('size-4', isOpen ? 'rotate-180' : 'rotate-0')}
          />
        </div>
        <div
          className={cn(
            'flex h-full flex-1 flex-col overflow-hidden',
            'text-mono bg-card-gradient rounded-xl',
            isOpen ? 'border-white-200 border' : '',
          )}
          style={{
            width: isOpen ? 300 : 0,
            opacity: isOpen ? 1 : 0,
          }}
        >
          <div className="flex h-full w-[300px] flex-col">
            <div className="relative flex h-9! border-b border-white/4">
              {(['orderbook', 'statistics'] as const).map((tab) => (
                <button
                  key={tab}
                  className={`relative h-9 cursor-pointer px-3 text-sm whitespace-nowrap transition-colors duration-200 hover:text-slate-50 ${
                    orderBookTab === tab ? 'text-slate-50' : 'text-slate-400'
                  }`}
                  onClick={() => setOrderBookTab(tab)}
                >
                  {tab === 'orderbook'
                    ? t('Order Book')
                    : tab === 'statistics'
                      ? t('Statistics')
                      : undefined}
                  {orderBookTab === tab && (
                    <div className="absolute right-0 bottom-0 left-0 h-px bg-slate-50" />
                  )}
                </button>
              ))}
            </div>

            {orderBookTab === 'orderbook' && (
              <PerpsOrderBook hidden={!showContent} />
            )}

            {orderBookTab === 'statistics' && <Statistics />}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      ref={containerRef}
      initial={{
        marginRight: isOpen ? 8 : 0,
      }}
      animate={{
        marginRight: isOpen ? 8 : 0,
      }}
      style={{
        position: 'relative',
      }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 30,
        mass: 0.5,
      }}
    >
      <motion.button
        className={cn(
          'flex items-center justify-center',
          'absolute top-1/2 -left-1.5 z-1 -translate-y-1/2',
          'h-6 w-3 rounded-full border-white/4 bg-white/10 backdrop-blur-[50px]',
          'cursor-pointer',
          containerHeight === 0 ? 'hidden' : '',
        )}
        initial={{
          x: isOpen ? '0px' : '-8px',
        }}
        animate={{
          x: isOpen ? '0px' : '-8px',
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 30,
          mass: 0.5,
        }}
        style={{
          top: containerHeight / 2 + 18,
        }}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <ChevronLeftIcon
          className={cn('size-4', isOpen ? 'rotate-180' : 'rotate-0')}
        />
      </motion.button>
      <motion.div
        className={cn(
          'flex h-full flex-1 flex-col overflow-hidden',
          'text-mono bg-card-gradient rounded-xl',
          isOpen ? 'border-white-200 border' : '',
        )}
        initial={{
          width: isOpen ? 300 : 0,
          opacity: isOpen ? 1 : 0,
        }}
        animate={{
          width: isOpen ? 300 : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 30,
          mass: 0.5,
        }}
        onAnimationComplete={() => {
          if (!isOpen) {
            setShowContent(false);
          }
        }}
      >
        <div className="flex h-full w-[300px] flex-col">
          <div className="relative flex h-9! border-b border-white/4">
            {(['orderbook', 'statistics'] as const).map((tab) => (
              <button
                key={tab}
                className={`relative h-9 cursor-pointer px-3 text-sm whitespace-nowrap transition-colors duration-200 hover:text-slate-50 ${
                  orderBookTab === tab ? 'text-slate-50' : 'text-slate-400'
                }`}
                onClick={() => setOrderBookTab(tab)}
              >
                {tab === 'orderbook'
                  ? t('Order Book')
                  : tab === 'statistics'
                    ? t('Statistics')
                    : undefined}
                {orderBookTab === tab && (
                  <motion.div
                    className="absolute right-0 bottom-0 left-0 h-px bg-slate-50"
                    layoutId="activePerpsDataViewTabLine"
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

          {orderBookTab === 'orderbook' && (
            <PerpsOrderBook hidden={!showContent} />
          )}

          {orderBookTab === 'statistics' && <Statistics />}
        </div>
      </motion.div>
    </motion.div>
  );
};
