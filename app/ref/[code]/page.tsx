import MarketsPage from '@/app/markets/crypto';
import {
  defaultSpotColumnStates,
  defaultPerpsColumnStates,
  getInitialSpotData,
  getInitialPerpsData,
} from '@/app/markets/crypto/page';
import { getServerCookie } from '@/lib/serverCookies';

export default async function ReflinkRedirectPage() {
  const initialData = await getInitialSpotData();
  const initialPerpsData = await getInitialPerpsData();

  const initialColumnStates = await getServerCookie('spot-table-columns');
  const initialPerpsColumnStates = await getServerCookie('perps-table-columns');

  const columnStates = {
    ...defaultSpotColumnStates,
    ...(initialColumnStates || {}),
  };

  const perpsColumnStates = {
    ...defaultPerpsColumnStates,
    ...(initialPerpsColumnStates || {}),
  };

  return (
    <MarketsPage
      initialData={initialData}
      initialColumnStates={columnStates}
      initialPerpsData={initialPerpsData}
      initialPerpsColumnStates={perpsColumnStates}
    />
  );
}
