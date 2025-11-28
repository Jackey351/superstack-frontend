import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Credit from './Credit';
import { metadata as rootMetadata } from '../layout';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    ...rootMetadata,
    title: `SUPERSTACK | ${t('Credit')}`,
    openGraph: {
      ...rootMetadata.openGraph,
      title: `SUPERSTACK | ${t('Credit')}`,
    },
    twitter: {
      ...rootMetadata.twitter,
      title: `SUPERSTACK | ${t('Credit')}`,
    },
  };
}

export default function CreditPage() {
  return <Credit />;
}
