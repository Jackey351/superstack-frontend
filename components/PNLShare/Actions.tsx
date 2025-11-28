import React, { useCallback, useState } from 'react';
import { Button } from '../ui/button';
import { Download, Loader2 } from 'lucide-react';
import Copy from '@/public/content_copy.svg';
import { toPng } from 'html-to-image';
import { usePNLShareContext } from './context';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useIsMobile } from '@/hooks/use-mobile';
import { copyImage, downloadImage } from '@/lib/downloadImage';

const Actions = () => {
  const isMobile = useIsMobile();
  const { containerRef } = usePNLShareContext();
  const t = useTranslations();
  const [saving, setSaving] = useState(false);
  const [copying, setCopying] = useState(false);

  const getImage = useCallback(async () => {
    if (!containerRef.current) {
      return;
    }
    const { width, height } = containerRef.current.getBoundingClientRect();
    const options = {
      cacheBust: true,
      skipFonts: true,
      pixelRatio: 2,
      quality: 1,
      width,
      height,
      useCORS: false,
      allowTaint: true,
      preferredFontFormat: 'woff2',
      includeQueryParams: true,
      style: {
        fontFamily: 'Proxima Nova, sans-serif',
      },
    };

    return toPng(containerRef.current, options).catch((err) => {
      toast.error(err?.message ?? t('Failed to generate image'));
      console.error(err);
      return null;
    });
  }, [containerRef, t]);
  const handleSave = useCallback(async () => {
    try {
      setSaving(true);
      await downloadImage({
        fetchUrl: getImage,
        fileName: 'pnl-share.png',
        mimeType: 'image/png',
        shareTitle: t('Download Image'),
      });
      toast.success(t('Image_Download_Success'));
    } catch (error) {
      toast.error(t('Failed to download image'));
      console.error(error);
    } finally {
      setSaving(false);
    }
  }, [getImage, t]);

  const handleCopy = useCallback(async () => {
    try {
      setCopying(true);
      await copyImage({
        fetchUrl: getImage,
        mimeType: 'image/png',
      });

      toast.success(t('Image_Copy_Success'));
    } catch (error) {
      toast.error(t('Failed to copy image'));
      console.error(error);
    } finally {
      setCopying(false);
    }
  }, [getImage, t]);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="secondary"
        onClick={handleCopy}
        size={isMobile ? 'sm' : 'default'}
        disabled={copying}
      >
        <span>{t('Copy Image')}</span>
        {copying ? <Loader2 className="size-4 animate-spin" /> : <Copy />}
      </Button>
      <Button
        onClick={handleSave}
        size={isMobile ? 'sm' : 'default'}
        disabled={saving}
      >
        <span>{t('Save Image')}</span>
        {saving ? <Loader2 className="size-4 animate-spin" /> : <Download />}
      </Button>
    </div>
  );
};

export default Actions;
