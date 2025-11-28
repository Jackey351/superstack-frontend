'use client';

import { useTheme } from 'next-themes';
import { Toaster as Sonner, ToasterProps } from 'sonner';
import { CircleCheck, XCircle } from 'lucide-react';

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = 'system' } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      className="toaster group"
      position="top-center"
      icons={{
        success: <CircleCheck className="h-4 w-4 text-green-500" />,
        error: <XCircle className="h-4 w-4 text-red-500" />,
      }}
      style={
        {
          '--normal-bg': 'var(--color-white-300)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--color-white-200)',
        } as React.CSSProperties
      }
      toastOptions={{
        className: 'backdrop-blur-[50px]',
      }}
      {...props}
    />
  );
};

export { Toaster };
