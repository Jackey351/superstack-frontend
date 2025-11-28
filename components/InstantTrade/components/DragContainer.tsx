import { cn } from '@/lib/utils';
import { DraggableAttributes } from '@dnd-kit/core';
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';
import { GripHorizontal } from 'lucide-react';
import React, { forwardRef, ReactNode } from 'react';

const DragContainer = forwardRef<
  HTMLDivElement,
  {
    children: ReactNode;
    header: ReactNode;
    isDragging: boolean;
    contentPosition: { left: number; top: number };
    setNodeRef: (node: HTMLDivElement | null) => void;
    listeners: SyntheticListenerMap | undefined;
    attributes: DraggableAttributes;
  }
>(
  (
    {
      children,
      header,
      isDragging,
      contentPosition,
      setNodeRef,
      listeners,
      attributes,
    },
    ref,
  ) => {
    return (
      <>
        <div
          className="fixed inset-0 z-[30] h-full w-full flex-1 bg-transparent"
          style={{ display: isDragging ? 'block' : 'none' }}
        />
        <div
          ref={ref}
          className={cn(
            'border-white-200 bg-white-200 fixed top-0 left-0 z-25 w-[300px] rounded-lg border text-xs backdrop-blur-[50px]',
          )}
          style={{
            transform: `translate3d(${contentPosition.left}px, ${contentPosition.top}px, 0)`,
            willChange: 'transform',
          }}
        >
          <div
            className={cn('flex w-full flex-col items-center justify-between')}
          >
            <div
              ref={setNodeRef}
              {...listeners}
              {...attributes}
              className={cn(
                'flex w-full flex-[0_0_12px] items-center justify-center bg-white/8',
                isDragging ? 'cursor-grab' : 'hover:cursor-grab',
                'rounded-t-lg',
              )}
            >
              <GripHorizontal className="size-3 text-slate-500 transition-colors duration-200 group-hover:text-slate-50" />
            </div>
            {header}
          </div>
          {children}
        </div>
      </>
    );
  },
);
DragContainer.displayName = 'DragContainer';

export default DragContainer;
