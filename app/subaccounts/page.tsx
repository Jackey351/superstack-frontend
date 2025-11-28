import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import SubAccounts from './SubAccounts';
import { metadata as rootMetadata } from '../layout';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    ...rootMetadata,
    title: `SUPERSTACK | ${t('Sub Accounts')}`,
    openGraph: {
      ...rootMetadata.openGraph,
      title: `SUPERSTACK | ${t('Sub Accounts')}`,
    },
    twitter: {
      ...rootMetadata.twitter,
      title: `SUPERSTACK | ${t('Sub Accounts')}`,
    },
  };
}

export default function SubAccountsPage() {
  return <SubAccounts />;
}
