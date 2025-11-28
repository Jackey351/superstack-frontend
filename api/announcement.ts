import { request } from '@/lib/request';

export interface Announcement {
  tag: { title: string; color: string };
  title: string;
  body: string;
  buttons: [{ title: string; link: string }, { title: string; link: string }];
  env: string[];
}

export async function fetchAnnouncements(params: {
  limit: number;
  offset: number;
  tag?: string;
  order?: string;
}) {
  return await request
    .get<{ announcement: Announcement; created_at_millis: number }[]>(
      '/api/announcements',
      {
        params,
      },
    )
    .then((res) => {
      return res.map((item) => ({
        ...item.announcement,
        body: atob(item.announcement.body),
        created_at_millis: item.created_at_millis,
      }));
    });
  // .catch((error) => {
  //   console.log(error);
  // });
}
