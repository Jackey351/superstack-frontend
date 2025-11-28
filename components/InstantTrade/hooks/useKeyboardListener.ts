import { useEffect, useRef } from 'react';
import { IInstantTradeContext } from '../context';
import { useQuickInputs } from './useQuickInputs';
import { toast } from 'sonner';

const SHORTCUT_TRIGGER = 'Space';

export function useKeyboardListener({
  setShowShortCuts,
}: {
  setShowShortCuts: IInstantTradeContext['setShowShortCuts'];
}) {
  const { openPositionInputs, closePositionInputs } = useQuickInputs();
  const shortcutTriggerPressedRef = useRef(false);

  useEffect(() => {
    const keyDownListener = async (e: KeyboardEvent) => {
      if (e.code === SHORTCUT_TRIGGER) {
        setShowShortCuts(true);
        shortcutTriggerPressedRef.current = true;
      }
      try {
        if (shortcutTriggerPressedRef.current && e.code !== SHORTCUT_TRIGGER) {
          if (['A', 'S', 'D', 'F'].includes(e.key.toUpperCase())) {
            const input = openPositionInputs.find(
              (i) => i.shortcut === e.key.toUpperCase(),
            );
            if (input) {
              dispatchEvent(
                new CustomEvent('instantTradeOpenPosition', {
                  detail: {
                    amountInUSD: input.amount,
                  },
                }),
              );
            }
          } else if (['Z', 'X', 'C', 'V'].includes(e.key.toUpperCase())) {
            const input = closePositionInputs.find(
              (i) => i.shortcut === e.key.toUpperCase(),
            );
            if (input) {
              dispatchEvent(
                new CustomEvent('instantTradeClosePosition', {
                  detail: {
                    percent: input.amount,
                  },
                }),
              );
            }
          }
        }
      } catch (error) {
        toast.error((error as Error).message);
      }
    };
    const keyUpListener = (e: KeyboardEvent) => {
      if (e.code === SHORTCUT_TRIGGER) {
        setShowShortCuts(false);
        shortcutTriggerPressedRef.current = false;
      }
    };
    window.addEventListener('keydown', keyDownListener);
    window.addEventListener('keyup', keyUpListener);
    return () => {
      window.removeEventListener('keydown', keyDownListener);
      window.removeEventListener('keyup', keyUpListener);
    };
  }, [closePositionInputs, openPositionInputs, setShowShortCuts]);
}
