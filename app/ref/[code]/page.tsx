import MarketsPage from '@/app/markets';
import { defaultColumnStates, getInitialData } from '@/app/page';
import { getServerCookie } from '@/lib/serverCookies';

export default async function ReflinkRedirectPage() {
  const initialData = await getInitialData();

  const initialColumnStates = await getServerCookie('spot-table-columns');

  const columnStates = {
    ...defaultColumnStates,
    ...(initialColumnStates || {}),
  };

  return (
    <MarketsPage initialData={initialData} initialColumnStates={columnStates} />
  );
}
