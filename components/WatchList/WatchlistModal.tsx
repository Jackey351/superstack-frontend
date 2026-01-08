import React, {
  FC,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTrigger,
} from '../ui/dialog';
import Content from './Content';
import { atomWithStorage } from 'jotai/utils';
import { useAtom } from 'jotai';
import { useIsMobile } from '@/hooks/use-mobile';
import { DragableId, useDragPosition } from '@/hooks/use-drag-position';
import { GripHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createPortal } from 'react-dom';
import { Button } from '../ui/button';
import { useTranslations } from 'next-intl';

let originalWidth = 0;
let originalHeight = 0;
let initialX = 0;
let initialY = 0;
const defaultSize = { width: 434, height: 372 };

const sizeAtom = atomWithStorage(
  'watchlist-modal-size',
  defaultSize,
  undefined,
  {
    getOnInit: true,
  },
);

const WatchlistModal: FC<{
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}> = ({ trigger, open, onOpenChange }) => {
  const t = useTranslations();
  const isMobile = useIsMobile();
  const [isResizing, setIsResizing] = useState(false);
  const [isOpen, setIsOpen] = useState(open ?? false);
  const [mode, setMode] = useState<'positions' | 'open_orders' | 'tokens'>(
    'tokens',
  );
  const [size, setSize] = useAtom(sizeAtom);
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
    containerRef,
    contentPosition,
  } = useDragPosition(DragableId.Watchlist);
  const isResizingRef = useRef(isResizing);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizingRef.current) {
        return;
      }
      setSize({
        width: Math.max(
          defaultSize.width,
          originalWidth - initialX + e.clientX,
        ),
        height: Math.max(
          defaultSize.height,
          originalHeight - initialY + e.clientY,
        ),
      });
    },
    [setSize],
  );
  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    document.body.style.userSelect = 'auto';
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove]);
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      setIsResizing(true);
      originalWidth = size.width;
      originalHeight = size.height;
      initialX = e.clientX;
      initialY = e.clientY;
      document.body.style.userSelect = 'none';

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    },
    [handleMouseMove, handleMouseUp, size.height, size.width],
  );
  const handleOpenChange = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      if (onOpenChange) {
        onOpenChange(open);
      }
    },
    [onOpenChange],
  );

  useEffect(() => {
    isResizingRef.current = isResizing;
  }, [isResizing]);
  useEffect(() => {
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);
  useEffect(() => {
    if (open !== undefined) {
      setIsOpen(open);
    }
  }, [open]);

  const tabs = useMemo(() => {
    return [
      {
        label: t('Watching'),
        key: 'tokens' as const,
        hidden: false,
      },
      // {
      //   label: t('Pools'),
      //   key: 'pools' as const,
      //   hidden: IS_PROD_ENV,
      // },
      {
        label: t('Positions'),
        key: 'positions' as const,
        hidden: false,
      },
      {
        label: t('Open Orders'),
        key: 'open_orders' as const,
        hidden: false,
      },
    ].filter((tab) => !tab.hidden);
  }, [t]);

  if (isMobile) {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="bg-white-100-gradient flex h-[100%] w-screen max-w-none! flex-col gap-0 overflow-hidden border p-0 backdrop-blur-[50px]">
          <DialogHeader className="mt-3 mb-2 flex px-4">
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2">
                {tabs.map((m) => (
                  <Button
                    key={m.key}
                    variant={mode === m.key ? 'secondary' : 'ghost'}
                    className={cn(
                      'relative h-auto! rounded-md border-none px-2 py-1 text-sm',
                      mode === m.key
                        ? 'bg-transparent text-slate-50 hover:border-transparent hover:bg-transparent'
                        : 'text-slate-500 hover:text-slate-500',
                    )}
                    onClick={() => {
                      setMode(m.key);
                    }}
                  >
                    {mode === m.key && (
                      <motion.div
                        layoutId="watchlist-mobile-tab-background"
                        className="bg-white-300 border-white-100 absolute inset-0 rounded-md border"
                        initial={false}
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
                    <span className="relative z-10">{m.label}</span>
                  </Button>
                ))}
              </div>
            </div>
            <DialogDescription className="hidden">Watchlist</DialogDescription>
          </DialogHeader>
          <Content mode={mode} setIsOpen={handleOpenChange} isOpen={isOpen} />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <div onClick={() => handleOpenChange(!isOpen)} className="contents">
        {trigger}
      </div>
      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-[30] h-full w-full flex-1 bg-transparent"
                style={{ display: isDragging || isResizing ? 'block' : 'none' }}
              />
              <div
                ref={containerRef}
                className={cn('fixed top-0 left-0 z-25 flex flex-col')}
                style={{
                  transform: `translate3d(${contentPosition.left}px, ${contentPosition.top}px, 0)`,
                  willChange: 'transform, width, height',
                  ...size,
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className={cn(
                    'border-white-200 bg-white-100-gradient overflow-hidden rounded-xl border text-xs backdrop-blur-[50px]',
                    'flex h-full w-full flex-col',
                  )}
                >
                  <div
                    className={cn(
                      'mb-2 flex w-full flex-col items-center justify-between',
                    )}
                  >
                    <div
                      ref={setNodeRef}
                      {...listeners}
                      {...attributes}
                      className={cn(
                        'bg-white-300 flex w-full flex-[0_0_12px] items-center justify-center',
                        isDragging ? 'cursor-grab' : 'hover:cursor-grab',
                        'rounded-t-lg',
                      )}
                    >
                      <GripHorizontal className="size-3 text-slate-500 transition-colors duration-200 group-hover:text-slate-50" />
                    </div>
                  </div>
                  <div className="flex h-7 items-center justify-between px-3 pt-4 pb-6">
                    <div className="flex items-center gap-2">
                      {tabs.map((m) => (
                        <Button
                          key={m.key}
                          variant={mode === m.key ? 'secondary' : 'ghost'}
                          className={cn(
                            'relative h-auto! rounded-lg border-none px-2 py-1 text-sm',
                            mode === m.key
                              ? 'bg-transparent text-slate-50 hover:border-transparent hover:bg-transparent'
                              : 'text-slate-500 hover:text-slate-500',
                          )}
                          onClick={() => {
                            setMode(m.key);
                          }}
                        >
                          {mode === m.key && (
                            <motion.div
                              layoutId={
                                isDragging
                                  ? undefined
                                  : 'watchlist-desktop-tab-background'
                              }
                              className="bg-white-300 border-white-100 absolute inset-0 rounded-lg border"
                              initial={false}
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
                          <span className="relative z-10">{m.label}</span>
                        </Button>
                      ))}
                    </div>
                    <X
                      className="size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
                      onClick={() => handleOpenChange(false)}
                    />
                  </div>
                  <Content
                    mode={mode}
                    setIsOpen={handleOpenChange}
                    isOpen={isOpen}
                  />
                  <div
                    onMouseDown={handleMouseDown}
                    className="absolute right-0 bottom-0 hidden h-2 w-2 cursor-nwse-resize md:block"
                  />
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
};

export default memo(WatchlistModal);
