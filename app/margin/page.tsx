import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { metadata as rootMetadata } from '../layout';
import MarginPageContent from './MarginPageContent';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    ...rootMetadata,
    title: `SUPERSTACK | ${t('Margin')}`,
    openGraph: {
      ...rootMetadata.openGraph,
      title: `SUPERSTACK | ${t('Margin')}`,
    },
    twitter: {
      ...rootMetadata.twitter,
      title: `SUPERSTACK | ${t('Margin')}`,
    },
  };
}

export default function MarginPage() {
  return <MarginPageContent />;
}
