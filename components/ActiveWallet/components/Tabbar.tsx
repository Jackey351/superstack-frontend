import React, { FC } from 'react';
import HomeIcon from '@/public/wallet/home.svg';
import HomeFillIcon from '@/public/wallet/home_fill.svg';
import ActivityIcon from '@/public/wallet/activity.svg';
import { useLocation, useNavigate } from 'react-router';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
// import Tooltip from '@/components/Tooltip';

const Tabbar: FC<{
  className?: string;
}> = ({ className }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const t = useTranslations();

  return (
    <div
      className={cn(
        'border-white-300 mt-auto flex h-14 shrink-0 basis-14 flex-row items-center justify-around border-t',
        className,
      )}
    >
      <div
        onClick={() => navigate('/')}
        className="group flex cursor-pointer flex-col items-center justify-center gap-1"
      >
        {pathname === '/' ? (
          <HomeFillIcon className="size-6 text-slate-50" />
        ) : (
          <HomeIcon className="size-6 text-slate-500 transition-colors duration-200 group-hover:text-slate-50" />
        )}
        <span
          className={cn(
            'text-xs',
            pathname === '/'
              ? 'text-slate-50'
              : 'text-slate-500 transition-colors duration-200 group-hover:text-slate-50',
          )}
        >
          {t('home_tab')}
        </span>
      </div>

      {/* <Tooltip
        trigger={
          <div
            // onClick={() => navigate('/activity')}
            className="group flex flex-col items-center justify-center gap-1"
          >
            <div className="group flex cursor-pointer flex-col items-center justify-center gap-1">
              <ActivityIcon
                className={cn(
                  'size-6',
                  pathname === '/activity'
                    ? 'text-slate-50'
                    : 'text-slate-500 transition-colors duration-200',
                )}
              />
              <span
                className={cn(
                  'text-xs',
                  pathname === '/activity'
                    ? 'text-slate-50'
                    : 'text-slate-500 transition-colors duration-200',
                )}
              >
                Activity
              </span>
            </div>
          </div>
        }
      >
        Coming Soon
      </Tooltip> */}
      <div
        onClick={() => navigate('/activity')}
        className="group flex cursor-pointer flex-col items-center justify-center gap-1"
      >
        <ActivityIcon
          className={cn(
            'size-6',
            pathname === '/activity'
              ? 'text-slate-50'
              : 'text-slate-500 transition-colors duration-200 group-hover:text-slate-50',
          )}
        />
        <span
          className={cn(
            'text-xs',
            pathname === '/activity'
              ? 'text-slate-50'
              : 'text-slate-500 transition-colors duration-200 group-hover:text-slate-50',
          )}
        >
          {t('activity_tab')}
        </span>
      </div>
    </div>
  );
};

export default Tabbar;
