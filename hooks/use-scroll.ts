import { RefObject, useEffect, useRef, useState } from 'react';

export interface ScrollState {
  x: number;
  y: number;
}

export function useScroll(ref: RefObject<HTMLElement>): ScrollState {
  const [state, setState] = useState<ScrollState>({ x: 0, y: 0 });
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleScroll = () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        setState({
          x: element.scrollLeft,
          y: element.scrollTop,
        });
      });
    };

    element.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      element.removeEventListener('scroll', handleScroll);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [ref]);

  return state;
}
