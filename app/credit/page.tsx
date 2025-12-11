import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Credit from './Credit';
import { metadata as rootMetadata } from '../layout';
// import { IS_PROD_UAT_ENV } from '@/constants';
// import CreditV2 from './CreditV2';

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
  // return IS_PROD_UAT_ENV ? <Credit /> : <CreditV2 />;
  return <Credit />;
}
