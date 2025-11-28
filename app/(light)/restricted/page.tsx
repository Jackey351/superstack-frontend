import { GeoBlockedDialog } from '@/components/GeoBlockedDialog';
const Page = () => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-cover bg-top bg-no-repeat">
      <GeoBlockedDialog open={true} />
    </div>
  );
};

export default Page;
