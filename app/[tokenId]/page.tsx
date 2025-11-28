// 'use client';
import { notFound } from 'next/navigation';
import TradingPage from '@/components/TradingPage';

interface SpotTradingPageProps {
  params: Promise<{ id: string }>;
}

const SpotTradingPage = async ({ params }: SpotTradingPageProps) => {
  if ((await params).id !== process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL)
    notFound();
  return <TradingPage />;
};

export default SpotTradingPage;
