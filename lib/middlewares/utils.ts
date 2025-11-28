import { NextRequest, NextResponse } from 'next/server';

export const middlewareResponse = (
  request: NextRequest,
  options: {
    json?: {
      message: string;
      status: number;
    };
    redirectUrl?: string;
    rewriteUrl?: string;
  },
) => {
  const { json, redirectUrl, rewriteUrl } = options;

  if (request.nextUrl.pathname.startsWith('/api')) {
    return NextResponse.json(
      {
        message: json?.message || '',
      },
      { status: json?.status },
    );
  }

  if (redirectUrl) {
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  if (rewriteUrl) {
    return NextResponse.rewrite(new URL(rewriteUrl, request.url));
  }

  return null;
};
