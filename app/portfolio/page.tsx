import { Metadata } from 'next';
import { PortfolioPage } from './components/PortfolioPage';
import { metadata as rootMetadata } from '../layout';

export const metadata: Metadata = {
  ...rootMetadata,
  title: 'SUPERSTACK | Balance',
  openGraph: {
    ...rootMetadata.openGraph,
    title: 'SUPERSTACK | Balance',
  },
  twitter: {
    ...rootMetadata.twitter,
    title: 'SUPERSTACK | Balance',
  },
};

export default function Page() {
  return <PortfolioPage />;
}
