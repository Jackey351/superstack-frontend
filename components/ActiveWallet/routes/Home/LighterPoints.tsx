import { useTranslations } from 'next-intl';
import { getPoints } from '@/services/lighter';
import IconLighter from '@/public/lighter.svg';

const LighterPoints = () => {
  const t = useTranslations();
  const points = getPoints();

  return (
    <>
      <p className="mb-1 px-4 text-sm text-slate-500">{t('Points')}</p>
      <div className="hover:bg-white-200 flex h-16 w-full justify-between px-4 py-2.5">
        <div className="flex items-center gap-2">
          <IconLighter className="size-8" />
          Lighter
        </div>
        <div className="flex items-center">{points}</div>
      </div>
    </>
  );
};

export default LighterPoints;
