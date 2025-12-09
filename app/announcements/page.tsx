'use client';

import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAnnouncementsContext } from './components/context';
import AnnouncementDetailDialog from './components/AnnouncementDetailDialog';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { fetchAnnouncements } from '@/api/announcement';
import { IS_PROD_ENV } from '@/constants';
import { useWaitlist } from '@/hooks/use-waitlist';
import { formatDate } from '../portfolio/components/Performance/utils';
import { motion } from 'framer-motion';

const PAGE_SIZE = 16;

// export const cardList = [
//   {
//     tag: { title: 'General', color: '#0092FF' },
//     title: 'Contact Support',
//     body: 'If you have any questions or feedback, feel free to reach out on <a href="https://discord.gg/RGwyUvxAMP" target="_blank" style="color:#0092FF; text-decoration: underline; text-underline-offset: 3px;" >Discord</a> or <a href="https://t.me/superstackxyz" target="_blank" style="color:#0092FF; text-decoration: underline; text-underline-offset: 3px;">Telegram</a>. You can find the support link in the footer below. The Superstack team is active 24/7 and always quick to respond.',
//     buttons: [
//       { title: 'Primary', link: 'https://discord.gg/RGwyUvxAMP' },
//       { title: 'Secondary', link: 'https://t.me/superstackxyz' },
//     ],
//     env: ['sit', 'uat', 'prod'],
//   },
// ].flatMap((item) =>
//   Array(7)
//     .fill(null)
//     .map((_, index) => ({
//       ...item,
//       id: index,
//     })),
// );

const AnnouncementsPage = () => {
  const t = useTranslations();
  const { setIsOpen, setAnnouncement } = useAnnouncementsContext();
  const [selectedTag, setSelectedTag] = useState<string | undefined>('All');
  const containerRef = useRef<HTMLDivElement>(null);
  const { myWaitList } = useWaitlist();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetching } =
    useInfiniteQuery({
      // include selectedTag in the queryKey so react-query refetches when it changes
      queryKey: [
        'announcements-pagination',
        {
          limit: PAGE_SIZE,
          offset: 0,
          ...(selectedTag !== 'All' && { tag: selectedTag }),
        },
      ],
      queryFn: ({ pageParam = 0, queryKey }) => {
        const [, { limit, tag }] = queryKey as [
          string,
          { limit: number; tag?: string },
        ];
        // pass tag through to backend (backend expects tag title)
        return fetchAnnouncements({ limit, offset: pageParam, tag });
      },
      getNextPageParam: (lastPage, allPages) => {
        if (!lastPage || lastPage.length < PAGE_SIZE) return undefined;
        return allPages.length * PAGE_SIZE;
      },
      initialPageParam: 0,
    });

  const { data: allAnnouncements } = useQuery({
    queryKey: ['announcements', { limit: 1000, offset: 0 }],
    queryFn: ({ queryKey: [, params] }) => fetchAnnouncements(params),
    gcTime: 0,
    staleTime: 0,
  });

  const announcements = useMemo(() => (data ? data.pages.flat() : []), [data]);

  const filteredAnnouncements = (announcements ?? []).filter((announcement) =>
    announcement.created_at_millis ===
    (IS_PROD_ENV ? 1764792497872 : 1764757257991)
      ? myWaitList?.[0]?.status === 1
      : true,
  );

  const filteredAllAnnouncements = (allAnnouncements ?? []).filter(
    (announcement) =>
      announcement.created_at_millis ===
      (IS_PROD_ENV ? 1764792497872 : 1764757257991)
        ? myWaitList?.[0]?.status === 1
        : true,
  );

  const uniqueTags = useMemo(
    () =>
      filteredAllAnnouncements
        ? [
            { title: 'All', color: '' },
            ...Array.from(
              new Map(
                filteredAllAnnouncements.map((item) => [
                  item.tag.title,
                  // `${item.tag.title}-${item.tag.color}`,
                  item.tag,
                ]),
              ).values(),
            ).sort((a, b) => {
              if (a.title === 'General') return -1;
              if (b.title === 'General') return 1;
              return 0;
            }),
          ]
        : [],
    [filteredAllAnnouncements],
  );

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        });
      },
      { root: null, rootMargin: '200px', threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  useEffect(() => {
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

  // helper to render skeleton cards
  const renderSkeletons = (count: number) => {
    return Array.from({ length: count }).map((_, i) => (
      <div
        key={`skeleton-${i}`}
        className="animate-pulse rounded-xl bg-white/4 p-5"
      >
        <div className="mb-3 h-5 w-3/5 rounded bg-white/8" />
        <div className="mb-3 h-40 rounded bg-white/6" />
        <div className="flex gap-3">
          <div className="h-8 w-20 rounded bg-white/6" />
          <div className="h-8 w-20 rounded bg-white/6" />
        </div>
      </div>
    ));
  };

  const showingSkeletons = filteredAnnouncements.length === 0 && isFetching;

  return (
    <div className="mx-auto flex max-w-[1355px] flex-col gap-4 px-4 pt-4 sm:pt-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl">{t('Announcements')}</h1>
      </div>

      <div className="flex gap-2.5 overflow-x-auto">
        {uniqueTags.map((tag) => {
          const isActive = selectedTag === tag.title;
          return (
            <div
              key={`${tag.title}-${tag.color}`}
              onClick={() => setSelectedTag(tag.title)}
              role="button"
              className={cn(
                'relative cursor-pointer rounded-[100px] border border-transparent bg-transparent px-3 py-1 text-sm text-slate-500 transition-colors duration-200 ease-out',
                isActive && 'border-white-100 text-slate-50',
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="announcement-tag-background"
                  className="absolute inset-[-1px] rounded-[100px] bg-white/8"
                  initial={false}
                  style={{
                    originY: '0px',
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 30,
                    mass: 0.5,
                  }}
                />
              )}
              {tag.title}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-5.5">
        {showingSkeletons
          ? renderSkeletons(PAGE_SIZE)
          : filteredAnnouncements.map((card, index) => (
              <div
                key={card.created_at_millis ?? index}
                className="border-white-100 flex h-[200px] cursor-pointer flex-col rounded-xl border bg-white/4 p-4"
                onClick={() => {
                  setAnnouncement(card);
                  setIsOpen(true);
                }}
              >
                <div className="flex items-center justify-between pb-2">
                  <div className="text-base text-slate-50">{card.title}</div>
                  <div className="text-xs text-slate-500">
                    {formatDate(card.created_at_millis)}
                  </div>
                </div>
                <div
                  ref={containerRef}
                  className="line-clamp-6 text-sm leading-5 break-words text-slate-200"
                  dangerouslySetInnerHTML={{ __html: card.body }}
                />
                {card.buttons?.length > 0 && (
                  <div className="mt-auto flex gap-2 pt-4">
                    {card.buttons?.map(
                      (
                        button: { title: string; link: string },
                        index: number,
                      ) => (
                        <Link
                          href={button.link}
                          key={button.title}
                          target="_blank"
                          onClick={(e) => e.stopPropagation()}
                          className={cn(
                            'rounded-md px-3 py-2 text-xs',
                            index === 0
                              ? 'bg-brand-primary/75 hover:bg-brand-primary/90'
                              : 'bg-white-300 border-white-100 hover:border-white-100 border text-white transition-all duration-200 hover:bg-white/8',
                          )}
                        >
                          {button.title}
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
      </div>

      {/* sentinel for intersection observer */}
      <div ref={loadMoreRef} className="h-6" />

      <div className="flex items-center justify-center py-4">
        {isFetchingNextPage && (
          <div className="text-sm text-slate-300">
            {t('loading_more_with_dots')}
          </div>
        )}
      </div>

      <AnnouncementDetailDialog />
    </div>
  );
};

export default AnnouncementsPage;
