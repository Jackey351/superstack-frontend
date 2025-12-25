import React, { useCallback, useState } from 'react';
import { FC } from 'react';
import { Button } from '../ui/button';
import IconCopy from '@/public/content_copy.svg';
import { toast } from 'sonner';
import { toBlob, toPng } from 'html-to-image';
import { createTempContainerWithLogo } from '@/lib/cloneForShare';
import { useTranslations } from 'next-intl';
import { copyImage } from '@/lib/downloadImage';
import { Loader2 } from 'lucide-react';

const CopyButton: FC<{
  imgRef: React.RefObject<HTMLImageElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  dominantColor: string;
}> = ({ imgRef, containerRef, dominantColor }) => {
  const [copying, setCopying] = useState(false);
  const t = useTranslations();

  const handleCopyImage = useCallback(async () => {
    setCopying(true);
    try {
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

      await copyImage({
        fetchUrl: () =>
          new Promise((resolve) => setTimeout(resolve, 100)).then(async () => {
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
                backgroundImage: dominantColor || '',
                fontFamily: 'Proxima Nova, sans-serif',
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

            return toPng(tempContainer, options);
          }),
        mimeType: 'image/png',
      });

      toast.success(t('Image_Copy_Success'));

      if (tempContainer && tempContainer.parentNode) {
        tempContainer.parentNode.removeChild(tempContainer);
      }
      // Check if image is loaded before generating PNG
      if (imgRef.current && !imgRef.current.complete) {
        toast.error(t('Wait_Image_Load'));
        return;
      }
    } catch (err) {
      console.error('Failed to copy image:', err);

      try {
        if (!containerRef.current) {
          toast.error(t('Failed_Create_Container'));
          return;
        }

        const tempContainer = createTempContainerWithLogo(
          containerRef.current,
          'linear-gradient(180deg, #0E0F15 0%, #0E0F15 100%)',
        );
        if (!tempContainer) {
          throw new Error('Failed to create temporary container');
        }

        const simpleFallbackOptions = {
          cacheBust: true,
          skipFonts: true,
          pixelRatio: 1,
          quality: 0.8,
          width: 360,
          backgroundColor: '#060A16',
          useCORS: false,
          allowTaint: false,
          preferredFontFormat: 'woff2',
          includeQueryParams: true,
          filter: (node: Element) => {
            return (
              node.tagName !== 'IMG' &&
              node.tagName !== 'VIDEO' &&
              node.tagName !== 'CANVAS'
            );
          },
        };

        const blob = await toBlob(tempContainer, simpleFallbackOptions);

        if (!blob) {
          toast.error(t('Failed_Copy_Image'));
          return;
        }

        toast.success(t('Image_Copy_Fallback'));

        if (tempContainer && tempContainer.parentNode) {
          tempContainer.parentNode.removeChild(tempContainer);
        }
      } catch (fallbackErr) {
        console.error('All copy methods failed:', fallbackErr);
        toast.error(t('Failed_Copy_Image'));
      }
    } finally {
      setCopying(false);
    }
  }, [containerRef, dominantColor, imgRef, t]);

  return (
    <Button
      className="flex-1 gap-1 rounded-full"
      onClick={handleCopyImage}
      disabled={copying}
    >
      {copying ? <Loader2 className="size-4 animate-spin" /> : <IconCopy />}
      {t('Copy Image')}
    </Button>
  );
};

export default CopyButton;
