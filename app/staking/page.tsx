import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Staking from './Staking';
import { metadata as rootMetadata } from '../layout';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    ...rootMetadata,
    title: `SUPERSTACK | ${t('Staking')}`,
    openGraph: {
      ...rootMetadata.openGraph,
      title: `SUPERSTACK | ${t('Staking')}`,
    },
    twitter: {
      ...rootMetadata.twitter,
      title: `SUPERSTACK | ${t('Staking')}`,
    },
  };
}

export default function StakingPage() {
  return <Staking />;
}
