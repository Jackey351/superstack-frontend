import { useTranslations } from 'next-intl';
import { useCallback, useMemo } from 'react';
import { Switch } from '@/components/ui/switch';
// import { useCWI } from '@/hooks/use-cwi';
import { toast } from 'sonner';

const OpenOnMarketsPage = () => {
  const t = useTranslations();
  // const { setIsSettingOpenOnMarketsPage } = useCWI();

  const openOnMarketsPage = useMemo(() => {
    const openOnMarketsPage = localStorage.getItem('openOnMarketsPage');
    return openOnMarketsPage ? JSON.parse(openOnMarketsPage) : false;
  }, []);

  const onCheckedChange = useCallback(
    async (checked: boolean) => {
      try {
        // setIsSettingOpenOnMarketsPage(true);
        localStorage.setItem('openOnMarketsPage', JSON.stringify(checked));
        if (checked) {
          toast.success(t('Activated'));
        } else {
          toast.success(t('Deactivated'));
        }
      } catch (error) {
        if (checked) {
          toast.success(t('Activation failed'));
        } else {
          toast.success(t('Deactivation failed'));
        }
        console.error(error);
      }
    },
    [t],
  );

  return (
    <div className="flex h-14 items-center justify-between px-4">
      <span className="text-[15px] text-slate-50">
        {t('Open on markets page')}
      </span>
      <div className="flex items-center gap-1 text-[15px] text-slate-500">
        <Switch
          defaultChecked={openOnMarketsPage}
          className="cursor-pointer data-[state=unchecked]:!bg-white/8 [&>span]:bg-slate-100"
          onCheckedChange={(value) => onCheckedChange(value)}
        />
      </div>
    </div>
  );
};

export default OpenOnMarketsPage;
