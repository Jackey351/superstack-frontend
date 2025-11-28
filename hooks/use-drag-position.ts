import { useDraggable } from '@dnd-kit/core';
import { useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { isEqual } from 'lodash-es';
import { useCallback, useEffect, useRef } from 'react';
import { useState } from 'react';
import { useMeasure } from 'react-use';

export enum DragableId {
  InstantTrade = 'InstantTrade',
  Watchlist = 'Watchlist',
}
const defaultPosition = {
  [DragableId.InstantTrade]: {
    top: 500,
    left: 5000,
  },
  [DragableId.Watchlist]: {
    top: 500,
    left: 5000,
  },
};

const initialContentPositionAtom = atomWithStorage(
  'dragable-content-position',
  defaultPosition,
  undefined,
  {
    getOnInit: true,
  },
);

export function useDragPosition(dragId: DragableId) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: dragId,
    });
  const [containerRef, { width, height }] = useMeasure<HTMLDivElement>();
  const [initialContentPosition, setInitialContentPosition] = useAtom(
    initialContentPositionAtom,
  );
  const [contentPosition, setContentPosition] = useState(
    initialContentPosition,
  );
  const [hasMounted, setHasMounted] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [relativePosition, setRelativePosition] = useState({
    topRatio: 0,
    leftRatio: 0,
  });
  const previousWindowSize = useRef({ width: 0, height: 0 });

  const handleSetContentPosition = useCallback(
    (
      positionCb: (position: { top: number; left: number }) => {
        top: number;
        left: number;
      },
    ) => {
      setContentPosition((prev) => {
        return { ...prev, [dragId]: positionCb(prev[dragId]) };
      });
    },
    [dragId],
  );

  useEffect(() => {
    setHasMounted(true);
  }, []);
  useEffect(() => {
    if (isDragging) {
      setContentPosition((prev) => {
        let top = Math.max(
          initialContentPosition[dragId].top + (transform?.y ?? 0),
          0,
        );
        let left = Math.max(
          initialContentPosition[dragId].left + (transform?.x ?? 0),
          0,
        );
        const maxLeft = window.innerWidth - width;
        const maxTop = window.innerHeight - height;
        top = Math.min(top, maxTop);
        left = Math.min(left, maxLeft);
        const newPosition = {
          ...prev,
          [dragId]: {
            top,
            left,
          },
        };
        if (isEqual(newPosition, prev)) {
          return prev;
        }
        return newPosition;
      });
    }
  }, [transform, isDragging, initialContentPosition, width, height, dragId]);
  useEffect(() => {
    if (!isDragging) {
      setInitialContentPosition((prev) => {
        if (isEqual(prev, contentPosition)) {
          return prev;
        }
        return contentPosition;
      });

      // Update relative position when dragging ends
      if (width && height && window.innerWidth && window.innerHeight) {
        const maxLeft = Math.max(1, window.innerWidth - width);
        const maxTop = Math.max(1, window.innerHeight - height);
        setRelativePosition({
          topRatio: contentPosition[dragId].top / maxTop,
          leftRatio: contentPosition[dragId].left / maxLeft,
        });
      }
    }
  }, [
    isDragging,
    setInitialContentPosition,
    contentPosition,
    width,
    height,
    dragId,
  ]);
  useEffect(() => {
    const handleResize = () => {
      if (!width || !height || !isInitialized) return;

      const currentWindowWidth = window.innerWidth;
      const currentWindowHeight = window.innerHeight;

      // Only update if window size actually changed
      if (
        previousWindowSize.current.width !== currentWindowWidth ||
        previousWindowSize.current.height !== currentWindowHeight
      ) {
        const maxLeft = Math.max(1, currentWindowWidth - width);
        const maxTop = Math.max(1, currentWindowHeight - height);

        const newPosition = {
          ...contentPosition,
          [dragId]: {
            top: Math.min(
              Math.max(0, relativePosition.topRatio * maxTop),
              maxTop,
            ),
            left: Math.min(
              Math.max(0, relativePosition.leftRatio * maxLeft),
              maxLeft,
            ),
          },
        };

        setContentPosition(newPosition);
        setInitialContentPosition(newPosition);

        previousWindowSize.current = {
          width: currentWindowWidth,
          height: currentWindowHeight,
        };
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [
    width,
    height,
    relativePosition,
    isInitialized,
    setInitialContentPosition,
    dragId,
    contentPosition,
  ]);
  useEffect(() => {
    if (hasMounted && width && height && !isInitialized) {
      const currentWindowWidth = window.innerWidth;
      const currentWindowHeight = window.innerHeight;

      previousWindowSize.current = {
        width: currentWindowWidth,
        height: currentWindowHeight,
      };

      if (isEqual(initialContentPosition[dragId], defaultPosition[dragId])) {
        // Set default position to bottom-left corner
        const defaultPosition = {
          ...contentPosition,
          [dragId]: {
            top: currentWindowHeight - height - 50,
            left: 0,
          },
        };
        setInitialContentPosition(defaultPosition);
        setContentPosition(defaultPosition);

        // Calculate initial relative position
        const maxLeft = Math.max(1, currentWindowWidth - width);
        const maxTop = Math.max(1, currentWindowHeight - height);
        setRelativePosition({
          topRatio: defaultPosition[dragId].top / maxTop,
          leftRatio: defaultPosition[dragId].left / maxLeft,
        });
      } else {
        setContentPosition(initialContentPosition);

        // Calculate relative position from stored absolute position
        const maxLeft = Math.max(1, currentWindowWidth - width);
        const maxTop = Math.max(1, currentWindowHeight - height);
        setRelativePosition({
          topRatio: initialContentPosition[dragId].top / maxTop,
          leftRatio: initialContentPosition[dragId].left / maxLeft,
        });
      }

      setIsInitialized(true);
    }
  }, [
    hasMounted,
    width,
    height,
    initialContentPosition,
    setInitialContentPosition,
    dragId,
    contentPosition,
    isInitialized,
  ]);

  return {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
    containerRef,
    contentPosition: contentPosition[dragId],
    handleSetContentPosition,
    width,
    height,
  };
}
