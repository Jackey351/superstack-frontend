import { requestUploadPnLShareImage } from '@/api/pnl';
import { useActiveWallet } from '@/context/wallet';
import { Plus } from 'lucide-react';
import React, { useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { usePNLShareContext } from './context';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

const ImageUploader = () => {
  const { wallet } = useActiveWallet();
  const { refetchBackgroundList } = usePNLShareContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const t = useTranslations();

  const handleImageChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !wallet?.solanaAddress) {
        return;
      }
      const loading = toast.loading(t('Uploading image'));
      try {
        await requestUploadPnLShareImage({
          wallet_address: wallet?.solanaAddress,
          image: file,
        });
        toast.success(t('Image uploaded successfully'), {
          id: loading,
        });
        refetchBackgroundList();
      } catch (error) {
        toast.error(`${t('Failed to upload image: ')} ${error}`, {
          id: loading,
        });
      }
    },
    [wallet?.solanaAddress, refetchBackgroundList, t],
  );
  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return (
    <div
      className={cn(
        'mt-3 mb-2 flex aspect-square size-10 flex-col items-center justify-center gap-2 md:size-25',
        'border-white-100 bg-white-100-gradient cursor-pointer rounded-lg border-1',
      )}
      onClick={handleClick}
    >
      <input
        type="file"
        className="hidden"
        accept="image/*"
        onChange={handleImageChange}
        ref={inputRef}
      />
      <Plus className="size-7" />
      <span className="hidden text-xs md:block">{t('Add Image')}</span>
    </div>
  );
};

export default ImageUploader;
