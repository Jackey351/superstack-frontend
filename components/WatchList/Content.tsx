import { useOpenOrders } from '@/hooks/use-open-orders';
import { usePositions } from '@/hooks/use-positions';
import { useWatchlist } from '@/hooks/use-watchlist';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { FC, useEffect, useRef } from 'react';
import TokenTableEmptyPlaceholder from '../TokenTableEmptyPlaceholder';
import OpenOrdersTable from './components/OpenOrdersTable';
import PositionsTable from './components/PositionTable';
import WatchingTable from './components/WatchingTable';

const Content: FC<{
  mode: 'positions' | 'open_orders' | 'tokens';
  setIsOpen: (isOpen: boolean) => void;
  isOpen: boolean;
}> = ({ mode, setIsOpen, isOpen }) => {
  const t = useTranslations();
  const { tokenWatchlist, perpsWatchlist } = useWatchlist();

  const {
    perpsPositionsData,
    hypercorePositionsData,
    solanaPositionsData,
    hyperevmPositionsData,
  } = usePositions();
  const { perpsOpenOrdersData, hypercoreOpenOrdersData, spotOpenOrdersData } =
    useOpenOrders();

  const watchingCount = tokenWatchlist.length + perpsWatchlist.length;
  const positionCount =
    perpsPositionsData.length +
    hypercorePositionsData.length +
    solanaPositionsData.length +
    hyperevmPositionsData.length;
  const openOrderCount =
    perpsOpenOrdersData.length +
    hypercoreOpenOrdersData.length +
    spotOpenOrdersData.length;

  const prevModeRef = useRef<typeof mode>(mode);
  const isInitialRender = useRef(true);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 24 : -24,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 24 : -24,
      opacity: 0,
    }),
  };

  const transition = {
    type: 'spring' as const,
    bounce: 0,
    duration: 0.12,
  };

  // Determine direction based on mode order: tokens -> positions -> open_orders
  const modeOrder = ['tokens', 'positions', 'open_orders'];
  const currentIndex = modeOrder.indexOf(mode);
  const prevIndex = modeOrder.indexOf(prevModeRef.current);
  const direction = currentIndex > prevIndex ? 1 : -1;

  useEffect(() => {
    prevModeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (!isOpen) {
      isInitialRender.current = true;
    } else {
      isInitialRender.current = false;
    }
  }, [isOpen]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AnimatePresence mode="wait" custom={direction}>
        {mode === 'tokens' && (
          <motion.div
            key="tokens"
            custom={direction}
            variants={slideVariants}
            initial={
              isInitialRender.current && mode === 'tokens' ? 'center' : 'enter'
            }
            animate="center"
            exit="exit"
            transition={transition}
            className="flex flex-1 flex-col overflow-hidden"
            onAnimationComplete={() => {
              if (isInitialRender.current) {
                isInitialRender.current = false;
              }
            }}
          >
            {watchingCount === 0 ? (
              <div className="relative h-full flex-1">
                <TokenTableEmptyPlaceholder
                  title={t('Not watching any tokens')}
                  description={t('Add tokens to watchlist and see them here')}
                />
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-2 overflow-auto">
                <WatchingTable
                  isOpen={isOpen}
                  setIsOpen={setIsOpen}
                  isPerps={false}
                />
                <WatchingTable
                  isOpen={isOpen}
                  setIsOpen={setIsOpen}
                  isPerps={true}
                />
              </div>
            )}
          </motion.div>
        )}
        {mode === 'positions' && (
          <motion.div
            key="positions"
            custom={direction}
            variants={slideVariants}
            initial={
              isInitialRender.current && mode === 'positions'
                ? 'center'
                : 'enter'
            }
            animate="center"
            exit="exit"
            transition={transition}
            className="flex flex-1 flex-col overflow-hidden"
            onAnimationComplete={() => {
              if (isInitialRender.current) {
                isInitialRender.current = false;
              }
            }}
          >
            {positionCount === 0 ? (
              <div className="relative h-full flex-1">
                <TokenTableEmptyPlaceholder
                  title={t('No position')}
                  description={t('Open positions and see them here')}
                />
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-2 overflow-auto">
                <PositionsTable setIsOpen={setIsOpen} isPerps={false} />
                <PositionsTable setIsOpen={setIsOpen} isPerps={true} />
              </div>
            )}
          </motion.div>
        )}
        {mode === 'open_orders' && (
          <motion.div
            key="open_orders"
            custom={direction}
            variants={slideVariants}
            initial={
              isInitialRender.current && mode === 'open_orders'
                ? 'center'
                : 'enter'
            }
            animate="center"
            exit="exit"
            transition={transition}
            className="flex h-full flex-1 flex-col overflow-hidden"
            onAnimationComplete={() => {
              if (isInitialRender.current) {
                isInitialRender.current = false;
              }
            }}
          >
            {openOrderCount === 0 ? (
              <div className="relative h-full flex-1">
                <TokenTableEmptyPlaceholder
                  title={t('No open order')}
                  description={t('Place orders and see them here')}
                />
              </div>
            ) : (
              <div className="flex h-full flex-1 flex-col gap-2 overflow-auto">
                <OpenOrdersTable setIsOpen={setIsOpen} isPerps={false} />
                <OpenOrdersTable setIsOpen={setIsOpen} isPerps={true} />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Content;
