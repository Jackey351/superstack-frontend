import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { VaultPage } from './VaultPage';
import { metadata as rootMetadata } from '../../../layout';

interface VaultPageProps {
  params: Promise<{ id: string }>;
}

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

export default async function Page({ params }: VaultPageProps) {
  const { id: vaultAddress } = await params;

  return <VaultPage vaultAddress={vaultAddress} />;
}
