import { Metadata } from 'next';
import TrenchMode from './TrenchMode';
import { metadata as rootMetadata } from '../layout';

export const metadata: Metadata = {
  ...rootMetadata,
  title: 'SUPERSTACK | Trench Mode',
  openGraph: {
    ...rootMetadata.openGraph,
    title: 'SUPERSTACK | Trench Mode',
  },
  twitter: {
    ...rootMetadata.twitter,
    title: 'SUPERSTACK | Trench Mode',
  },
};

export default function TrenchModePage() {
  return <TrenchMode />;
}
