import { useCallback, useEffect, useRef } from 'react';
import { useTradingViewChartContext } from '../context';
import { EntityId } from '@/public/charting_library/charting_library';
import { TVHideLineEvent, TVLineKind, TVShowLineEvent } from '../utils/events';
import { createLine } from '../utils/createLine';
import { hideLine } from '../utils/hideLine';
import { dispatchLineMoveEvent } from '../utils/dispatchLineMoveEvent';
import { atomWithStorage } from 'jotai/utils';
import { useAtom } from 'jotai';

export type LineIdMap = Map<
  EntityId,
  { kind: TVLineKind; orderId: string | number | undefined }
>;

export const linesVisibleAtom = atomWithStorage(
  'tradingviewLinesVisible',
  true,
  undefined,
  {
    getOnInit: true,
  },
);

export function useSubscribeToLineChange() {
  const { settingsRef, widget, datafeed } = useTradingViewChartContext();
  const lineIdMapRef = useRef<LineIdMap>(new Map());
  const eventListRef = useRef<Array<TVShowLineEvent | TVHideLineEvent>>([]);
  const [linesVisible] = useAtom(linesVisibleAtom);
  const isProcessingRef = useRef(false);
  const pendingEventsRef = useRef<Array<CustomEvent<TVShowLineEvent>>>([]);

  // Function to process event queue
  const processEventQueue = useCallback(async () => {
    if (isProcessingRef.current) {
      return;
    }

    isProcessingRef.current = true;

    while (pendingEventsRef.current.length > 0) {
      const event = pendingEventsRef.current.shift();
      if (!event) continue;

      if (!widget || !settingsRef.current || !datafeed || !linesVisible) {
        continue;
      }

      try {
        await createLine({
          widget: widget,
          settings: settingsRef.current,
          datafeed: datafeed,
          event,
          lineIdMapRef,
        });
      } catch (error) {
        console.error('Error processing line event:', error);
      }
    }

    isProcessingRef.current = false;
  }, [linesVisible, settingsRef, widget, datafeed]);

  useEffect(() => {
    const processer = async () => {
      for (const event of eventListRef.current) {
        if (!widget || !settingsRef.current || !datafeed) {
          return;
        }
        if (linesVisible) {
          if (event instanceof TVShowLineEvent) {
            await createLine({
              widget: widget,
              settings: settingsRef.current,
              datafeed: datafeed,
              event: new CustomEvent(TVShowLineEvent.type, {
                detail: event,
              }),
              lineIdMapRef,
            });
          } else if (event instanceof TVHideLineEvent) {
            hideLine(
              widget,
              lineIdMapRef.current,
              new CustomEvent(TVHideLineEvent.type, {
                detail: event,
              }),
            );
          }
        } else {
          hideLine(
            widget,
            lineIdMapRef.current,
            new CustomEvent(TVHideLineEvent.type, {
              detail: new TVHideLineEvent({
                kind: event.kind,
                orderId: event.orderId,
              }),
            }),
          );
        }
      }
    };
    processer();
  }, [datafeed, linesVisible, settingsRef, widget]);
  useEffect(() => {
    const listener = (event: CustomEvent<TVShowLineEvent>) => {
      eventListRef.current.push(event.detail);

      // Add event to queue
      pendingEventsRef.current.push(event);

      // Start processing queue
      processEventQueue();
    };
    window.addEventListener(TVShowLineEvent.type, listener as EventListener);

    return () => {
      window.removeEventListener(
        TVShowLineEvent.type,
        listener as EventListener,
      );
    };
  }, [processEventQueue]);
  useEffect(() => {
    const listener = (event: CustomEvent<TVHideLineEvent>) => {
      eventListRef.current.push(event.detail);
      hideLine(widget, lineIdMapRef.current, event);
    };
    window.addEventListener(TVHideLineEvent.type, listener as EventListener);
    return () => {
      window.removeEventListener(
        TVHideLineEvent.type,
        listener as EventListener,
      );
    };
  }, [widget]);
  useEffect(() => {
    const listener = (id: EntityId, type: string) => {
      if (
        type !== 'points_changed' ||
        !widget ||
        !settingsRef.current ||
        !datafeed
      ) {
        return;
      }
      const result = lineIdMapRef.current.get(id);
      if (!result) {
        return;
      }
      const { kind } = result;

      switch (kind) {
        case TVLineKind.Limit: {
          console.log('dispatchLineMoveEvent: ', id, kind);
          dispatchLineMoveEvent({
            widget: widget,
            settings: settingsRef.current,
            datafeed: datafeed,
            lineId: id,
            kind: TVLineKind.Limit,
          });
          break;
        }
        case TVLineKind.SLTrigger: {
          dispatchLineMoveEvent({
            widget: widget,
            settings: settingsRef.current,
            datafeed: datafeed,
            lineId: id,
            kind: TVLineKind.SLTrigger,
          });
          break;
        }
        case TVLineKind.SLPrice: {
          dispatchLineMoveEvent({
            widget: widget,
            settings: settingsRef.current,
            datafeed: datafeed,
            lineId: id,
            kind: TVLineKind.SLPrice,
          });
          break;
        }
        case TVLineKind.TPTrigger: {
          dispatchLineMoveEvent({
            widget: widget,
            settings: settingsRef.current,
            datafeed: datafeed,
            lineId: id,
            kind: TVLineKind.TPTrigger,
          });
          break;
        }
        case TVLineKind.TPPrice: {
          dispatchLineMoveEvent({
            widget: widget,
            settings: settingsRef.current,
            datafeed: datafeed,
            lineId: id,
            kind: TVLineKind.TPPrice,
          });
          break;
        }
      }
    };
    try {
      widget?.subscribe('drawing_event', listener);
    } catch (err) {
      console.error(err);
    }
  }, [datafeed, settingsRef, widget]);
}
