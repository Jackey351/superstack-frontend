'use client';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useEffect, useRef, useState } from 'react';

const VCONSOLE_STORAGE_KEY = 'vconsole_enabled';
const CLICK_THRESHOLD = 5;
const TIME_WINDOW = 3000; // 3 seconds
const UseVconsole = false;
export const GeoBlockedDialog = ({ open }: { open: boolean }) => {
  const [clickCount, setClickCount] = useState(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vConsoleRef = useRef<any>(null);

  useEffect(() => {
    if (window.XMLHttpRequest !== undefined) {
      // Check localStorage to see if vconsole should be enabled by default
      const shouldEnableVConsole = // disable vconsole
        localStorage.getItem(VCONSOLE_STORAGE_KEY) === 'true';

      if (UseVconsole && shouldEnableVConsole && !vConsoleRef.current) {
        import('vconsole').then((VConsoleModule) => {
          const VConsole = VConsoleModule.default;
          vConsoleRef.current = new VConsole();
        });
      }
    }

    return () => {
      if (vConsoleRef.current) {
        vConsoleRef.current.destroy();
      }
    };
  }, []);

  const handleTitleClick = () => {
    // Clear existing timer
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }

    const newClickCount = clickCount + 1;
    setClickCount(newClickCount);

    // Set timer to reset click count after 3 seconds
    clickTimerRef.current = setTimeout(() => {
      setClickCount(0);
    }, TIME_WINDOW);

    // If clicked 5 times, enable vconsole
    if (UseVconsole && newClickCount >= CLICK_THRESHOLD) {
      import('vconsole').then((VConsoleModule) => {
        const VConsole = VConsoleModule.default;
        vConsoleRef.current = new VConsole();
      });
      localStorage.setItem(VCONSOLE_STORAGE_KEY, 'true');
      console.log('VConsole enabled! Refresh the page to see it by default.');
      setClickCount(0);
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
      }
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className="bg-white-100-gradient border-white-200 h-auto w-full p-0 backdrop-blur-[50px] md:w-[360px] [&>button]:hidden"
        overlayclassname="bg-black/25 backdrop-blur-[2px]"
      >
        <div className="container flex flex-col items-center justify-center gap-6 p-10">
          <div className="stack">
            <p
              className="text-center text-2xl font-semibold select-none"
              onClick={handleTitleClick}
            >
              Not Available
            </p>
            <p className="text-muted-foreground mt-3 text-center text-sm">
              This site is not available in your region.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
