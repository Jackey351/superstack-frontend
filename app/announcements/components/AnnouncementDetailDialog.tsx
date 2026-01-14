import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useAnnouncementsContext } from './context';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { formatDate } from '@/app/portfolio/components/Performance/utils';

const AnnouncementDetailDialog = () => {
  const { isOpen, handleClose, announcement } = useAnnouncementsContext();

  return (
    <Dialog open={isOpen} onOpenChange={() => handleClose()}>
      <DialogContent
        className="flex h-[582px] w-120 flex-col gap-0 overflow-auto rounded-xl border-white/5 bg-white/2 p-0 px-6 py-6 backdrop-blur-[50px]"
        overlayclassname="bg-black/25 backdrop-blur-[2px]"
        closeclassname="top-7 right-6"
      >
        <div className="h-fit text-base text-slate-50">
          {announcement.title}
        </div>
        <div
          className="pt-4.5 pb-6 text-sm leading-5 break-words text-slate-200"
          dangerouslySetInnerHTML={{ __html: announcement.body }}
        />
        <div className="flex gap-2">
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
              >
                {button.title}
              </Link>
            ),
          )}
        </div>
        <div className="pt-4 text-xs text-slate-500">
          {formatDate(announcement.created_at_millis)}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AnnouncementDetailDialog;
