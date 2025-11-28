import { useTranslations } from 'next-intl';
import { useCallback, useMemo } from 'react';
import { Switch } from '@/components/ui/switch';
import { useCWI } from '@/hooks/use-cwi';
import { toast } from 'sonner';

const OpenOnTradingPage = () => {
  const t = useTranslations();
  const { setIsSettingOpenOnTradingPage } = useCWI();

  const openOnTradingPage = useMemo(() => {
    const openOnTradingPage = localStorage.getItem('openOnTradingPage');
    return openOnTradingPage ? JSON.parse(openOnTradingPage) : false;
  }, []);

  const onCheckedChange = useCallback(
    async (checked: boolean) => {
      try {
        setIsSettingOpenOnTradingPage(true);
        localStorage.setItem('openOnTradingPage', JSON.stringify(checked));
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
    [t, setIsSettingOpenOnTradingPage],
  );

  return (
    <div className="flex h-14 items-center justify-between px-4">
      <span className="text-[15px] text-slate-50">
        {t('Open on trading page')}
      </span>
      <div className="flex items-center gap-1 text-[15px] text-slate-500">
        <Switch
          defaultChecked={openOnTradingPage}
          className="cursor-pointer data-[state=unchecked]:!bg-white/8 [&>span]:bg-slate-100"
          onCheckedChange={(value) => onCheckedChange(value)}
        />
      </div>
    </div>
  );
};

export default OpenOnTradingPage;
