import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Vaults from '../../Vaults';
import { metadata as rootMetadata } from '../../../layout';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    ...rootMetadata,
    title: `SUPERSTACK | ${t('Vaults')}`,
    openGraph: {
      ...rootMetadata.openGraph,
      title: `SUPERSTACK | ${t('Vaults')}`,
    },
    twitter: {
      ...rootMetadata.twitter,
      title: `SUPERSTACK | ${t('Vaults')}`,
    },
  };
}

export default function LighterUsersVaultsPage() {
  return <Vaults isRootPage={false} isLighter={true} />;
}
