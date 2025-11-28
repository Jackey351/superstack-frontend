import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(
      `https://api.hyperfolio.xyz/hyperbeat/points?user=${request.nextUrl.searchParams.get('user')}&cache=false`,
      {
        headers: {
          'x-api-key': process.env.HYPERFOLIO_API_KEY!,
        },
        next: { revalidate: 0 },
      },
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch points: ${response.status}` },
        { status: response.status },
      );
    }

    const points = await response.json();

    return NextResponse.json(points, {
      status: 200,
    });
  } catch (error) {
    console.error('Hyperbeat points error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
