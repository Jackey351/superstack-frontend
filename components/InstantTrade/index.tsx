'use client';

import React, { FC, useEffect, useState } from 'react';
import Content from './components/Content';
import { createPortal } from 'react-dom';
import { DragableId, useDragPosition } from '@/hooks/use-drag-position';
import DragContainer from './components/DragContainer';
import { InstantTradeProvider } from './context';
import { useMisc } from '@/hooks/use-misc';

// const isInstantTradeMinimizedAtom = atomWithStorage(
//   'instant-trade-minimized-state',
//   true,
// );

const InstantTrade: FC = () => {
  const { instantTradeOpen } = useMisc();
  const [hasMounted, setHasMounted] = useState(false);
  const [isInstantTradeMinimized] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
    containerRef,
    contentPosition,
  } = useDragPosition(DragableId.InstantTrade);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted || !instantTradeOpen) {
    return null;
  }

  return createPortal(
    <InstantTradeProvider>
      <DragContainer
        header={null}
        ref={containerRef}
        isDragging={isDragging}
        contentPosition={contentPosition}
        setNodeRef={setNodeRef}
        listeners={listeners}
        attributes={attributes}
      >
        {!isInstantTradeMinimized && (
          <Content isInstantTradeMinimized={isInstantTradeMinimized} />
        )}
      </DragContainer>
    </InstantTradeProvider>,
    document.body,
  );
};

export default InstantTrade;
