import React, { FC, useCallback, useState } from 'react';
import { toast } from 'sonner';
import { toPng } from 'html-to-image';
import { useTranslations } from 'next-intl';
import { createTempContainerWithLogo } from '@/lib/cloneForShare';
import { Button } from '../ui/button';
import ArrowDown from '@/public/arrow_downward.svg';
import { downloadImage } from '@/lib/downloadImage';
import { Loader2 } from 'lucide-react';

const SaveButton: FC<{
  imgRef: React.RefObject<HTMLImageElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  symbol: string;
}> = ({ imgRef, containerRef, symbol }) => {
  const t = useTranslations();
  const [saving, setSaving] = useState(false);

  const handleSave = useCallback(async () => {
    setSaving(true);
    // Check if image is loaded before generating PNG
    if (imgRef.current && !imgRef.current.complete) {
      toast.error(t('Wait_Image_Load'));
      return;
    }

    if (!containerRef.current) {
      toast.error(t('Failed_Create_Container'));
      return;
    }

    const tempContainer = createTempContainerWithLogo(
      containerRef.current,
      'linear-gradient(180deg, #0E0F15 0%, #0E0F15 100%)',
    );
    if (!tempContainer) {
      toast.error(t('Failed_Create_Container'));
      return;
    }

    setTimeout(async () => {
      const options = {
        cacheBust: true,
        skipFonts: true,
        pixelRatio: 2,
        quality: 1,
        width: 360,
        height: undefined,
        useCORS: false,
        allowTaint: true,
        preferredFontFormat: 'woff2',
        includeQueryParams: true,
        style: {
          backgroundColor: '#060A16',
        },
        filter: (node: Element) => {
          if (node.tagName === 'IMG') {
            const img = node as HTMLImageElement;
            if (
              img.src.includes('app.hyperliquid.xyz') &&
              !img.src.includes('/api/image-proxy')
            ) {
              return false;
            }
          }
          return true;
        },
      };

      return downloadImage({
        fetchUrl: () => toPng(tempContainer, options),
        fileName: `${symbol || 'token'}-share.png`,
        mimeType: 'image/png',
        shareTitle: t('Download Image'),
      })
        .then(() => {
          toast.success(t('Image_Download_Success'));
        })
        .catch(async (err) => {
          console.error('Failed to download image:', err);

          // Fallback: try without images
          const fallbackOptions = {
            cacheBust: true,
            skipFonts: true,
            pixelRatio: 1,
            quality: 0.8,
            width: 360,
            backgroundColor: '#060A16',
            useCORS: false,
            allowTaint: true,
            preferredFontFormat: 'woff2',
            includeQueryParams: true,
            style: {
              backgroundColor: '#060A16',
            },
            filter: (node: Element) => node.tagName !== 'IMG',
          };

          return downloadImage({
            fetchUrl: () => toPng(tempContainer, fallbackOptions),
            fileName: `${symbol || 'token'}-share-no-logo.png`,
            mimeType: 'image/png',
            shareTitle: t('Download Image'),
          })
            .then(() => {
              toast.success(t('Image_Download_Success'));
            })
            .catch((fallbackErr) => {
              console.error('All download methods failed:', fallbackErr);
              toast.error(t('Failed_Download_Image'));
            });
        })
        .finally(() => {
          if (tempContainer && tempContainer.parentNode) {
            tempContainer.parentNode.removeChild(tempContainer);
          }
          setSaving(false);
        });
    }, 100);
  }, [imgRef, containerRef, t, symbol, setSaving]);

  return (
    <Button
      variant="secondary"
      className="flex-1 gap-1 rounded-full"
      onClick={handleSave}
      disabled={saving}
    >
      <ArrowDown className="size-3.5" />
      {saving ? <Loader2 className="size-4 animate-spin" /> : t('Download')}
    </Button>
  );
};

export default SaveButton;
