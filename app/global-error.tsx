'use client';

import { useEffect } from 'react';
import { trackException } from '@/lib/application-insights';
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
    trackException(error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center">
          <h2 className="mb-4 text-xl font-semibold">Something went wrong!</h2>
          <button
            className="bg-brand-primary rounded px-4 py-2 text-white"
            onClick={() => reset()}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
