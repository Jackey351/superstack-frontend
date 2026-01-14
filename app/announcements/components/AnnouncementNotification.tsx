import { useState } from 'react';
import { useAnnouncementsContext } from './context';
import Link from 'next/link';
import { cn, hexToRgba } from '@/lib/utils';
import CloseIcon from '@/public/close.svg';
import { useEffect, useRef } from 'react';
// import { useRouter } from 'next/navigation';
import { useCWI } from '@/hooks/use-cwi';
import { useQuery } from '@tanstack/react-query';
import { fetchAnnouncements } from '@/api/announcement';
import AnnouncementDetailDialog from './AnnouncementDetailDialog';
import { useWaitlist } from '@/hooks/use-waitlist';
import { IS_PROD_ENV } from '@/constants';
import {
  isInvitedAtom,
  isAccessCodeAuthorizedAtom,
} from '@/components/InviteCode';
import { useAtom } from 'jotai';
import { useActiveWallet } from '@/context/wallet';

const pageSize = 1000;
const AnnouncementNotification = () => {
  // const router = useRouter();
  const { setIsOpen, setAnnouncement } = useAnnouncementsContext();
  const { extra, setExtra, updateCWI, isFetchingCWI } = useCWI();
  const [offset, setOffset] = useState(0);
  const { myWaitList } = useWaitlist();
  const { wallet } = useActiveWallet();
  const [isInvited] = useAtom(isInvitedAtom);
  const [isAccessCodeAuthorized] = useAtom(isAccessCodeAuthorizedAtom);

  const { data: announcements } = useQuery({
    queryKey: ['announcements', { limit: pageSize, offset, order: 'desc' }],
    queryFn: ({ queryKey: [, params] }) => fetchAnnouncements(params),
    refetchInterval: 5000,
    gcTime: 0,
    staleTime: 0,
  });

  const filteredCardList = (announcements ?? []).filter((announcement) =>
    announcement.created_at_millis ===
    (IS_PROD_ENV ? 1764792497872 : 1764757257991)
      ? myWaitList?.[0]?.status === 1 &&
        !extra.dismissAnnouncementNotificationIds?.includes(
          announcement.created_at_millis,
        )
      : !extra.dismissAnnouncementNotificationIds?.includes(
          announcement.created_at_millis,
        ),
  );

  const announcement = filteredCardList[0];
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      announcements &&
      filteredCardList &&
      announcements.length === pageSize &&
      filteredCardList.length === 0
    ) {
      setOffset((o) => o + pageSize);
    }
  }, [announcements, filteredCardList]);

  useEffect(() => {
    // setTimeout(() => {
    //   updateCWI({
    //     extra: {
    //       ...extra,
    //       dismissAnnouncementNotificationIds: [],
    //     },
    //   });
    // }, 1000);
    const container = containerRef.current;
    if (!container) {
      return;
    }
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A') {
        e.stopPropagation();
      }
    };

    container.addEventListener('click', handleClick);

    return () => {
      container.removeEventListener('click', handleClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef.current]);

  if (
    !announcement ||
    isFetchingCWI ||
    !wallet?.ethereumAddress ||
    !isInvited ||
    !isAccessCodeAuthorized
  ) {
    return;
  }

  return (
    <div className="fixed right-[16px] bottom-[40px] z-49">
      {filteredCardList.length > 1 && (
        <div className="absolute inset-0 -top-2 -z-1 rounded-xl border border-white/5 bg-white/2 backdrop-blur-[20px]" />
      )}
      <div
        className={cn(
          'w-80 cursor-pointer rounded-xl border border-white/5 bg-white/2 p-4',
          filteredCardList.length > 1
            ? 'bg-white/1 backdrop-blur-[20px]'
            : 'bg-white/4 backdrop-blur-[20px]',
        )}
        onClick={() => {
          setAnnouncement(announcement);
          setIsOpen(true);
          // router.push('/announcements');
        }}
      >
        <div className="relative z-10 flex items-center justify-between pb-2">
          <div
            className="rounded-[100px] px-2 py-1 text-xs text-slate-50"
            style={{
              color: `#${announcement.tag.color}`,
              background: hexToRgba(announcement.tag.color, 0.1),
            }}
          >
            {announcement.tag.title}
          </div>
          <CloseIcon
            className="cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
            onClick={(e: { stopPropagation: () => void }) => {
              e.stopPropagation();
              setExtra((e) => ({
                ...e,
                dismissAnnouncementNotificationIds: [
                  ...(e.dismissAnnouncementNotificationIds ?? []),
                  announcement.created_at_millis,
                ],
              }));
              updateCWI({
                extra: {
                  ...extra,
                  dismissAnnouncementNotificationIds: [
                    ...(extra.dismissAnnouncementNotificationIds ?? []),
                    announcement.created_at_millis,
                  ],
                },
              });
            }}
          />
        </div>
        <div className="pb-2 text-base text-slate-50">{announcement.title}</div>
        <div
          ref={containerRef}
          className="line-clamp-6 text-sm leading-5 break-words text-slate-200"
          dangerouslySetInnerHTML={{ __html: announcement.body }}
        />
        {announcement.buttons?.length > 0 && (
          <div className="flex gap-2 pt-4">
            {announcement.buttons?.map(
              (button: { title: string; link: string }, index: number) => (
                <Link
                  href={button.link}
                  key={button.title}
                  target="_blank"
                  className={cn(
                    'rounded-md px-3 py-2 text-xs',
                    index === 0
                      ? 'bg-brand-primary/75 hover:bg-brand-primary/90'
                      : 'bg-white-300 border-white-100 hover:border-white-100 border text-slate-50 transition-all duration-200 hover:bg-white/8',
                  )}
                  onClick={(e) => e.stopPropagation()}
                >
                  {button.title}
                </Link>
              ),
            )}
          </div>
        )}
      </div>
      <AnnouncementDetailDialog />
    </div>
  );
};

export default AnnouncementNotification;
