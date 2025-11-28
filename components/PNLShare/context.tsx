import {
  createContext,
  FC,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { PerpShare, PerpsAccountShare, SpotShare } from './types';
import SharePnLDefaultBg1 from '@/public/share-pnl-default-bg-1.webp';
import SharePnLDefaultBg2 from '@/public/share-pnl-default-bg-2.webp';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { fetchPnLShareImageList, requestDeletePnLShareImage } from '@/api/pnl';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

export const PNLShareContext = createContext<{
  data: PerpShare | PerpsAccountShare | SpotShare;
  background: { isDefault: boolean; image: string } | undefined;
  setBackground: (background: {
    isDefault: boolean;
    image: string;
    imagePath: string;
  }) => void;
  backgroundList: Array<{
    isDefault: boolean;
    image: string;
    imagePath: string;
  }>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  refetchBackgroundList: () => void;
  onDeleteImage: (imageUrl: string) => void;
}>({
  data: {} as PerpShare | PerpsAccountShare,
  background: { isDefault: true, image: '' },
  setBackground: () => {},
  backgroundList: [],
  containerRef: { current: null },
  refetchBackgroundList: () => {},
  onDeleteImage: () => {},
});

const defaultBackgroundList = [
  {
    isDefault: true,
    image: SharePnLDefaultBg1.src,
    imagePath: '',
  },
  {
    isDefault: true,
    image: SharePnLDefaultBg2.src,
    imagePath: '',
  },
];

export const PNLShareProvider: FC<{
  children: React.ReactNode;
  data: PerpShare | PerpsAccountShare | SpotShare;
}> = ({ children, data }) => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const containerRef = useRef<HTMLDivElement>(null);
  const [background, setBackground] = useState<{
    isDefault: boolean;
    image: string;
    imagePath: string;
  }>(defaultBackgroundList[0]);
  const {
    data: backgroundListRes = { images: [] },
    refetch: refetchBackgroundList,
  } = useQuery({
    queryKey: ['pnlShareImageList', wallet?.solanaAddress ?? ''],
    queryFn: ({ queryKey: [, wallet_address] }) =>
      fetchPnLShareImageList({ wallet_address }),
    enabled: !!wallet?.solanaAddress,
  });
  const [backgroundList, setBackgroundList] = useState<
    Array<{
      isDefault: boolean;
      image: string;
      imagePath: string;
    }>
  >(defaultBackgroundList);

  const onDeleteImage = useCallback(
    async (imageUrl: string) => {
      const index = backgroundList.findIndex((item) => item.image === imageUrl);
      const deletedImagePath = backgroundList[index].imagePath;
      const newBackgroundList = backgroundList.filter(
        (item) => item.image !== imageUrl,
      );
      setBackgroundList(newBackgroundList);
      setTimeout(() => {
        setBackground((prev) => {
          if (prev.image === imageUrl) {
            return newBackgroundList[index] || newBackgroundList[0];
          }
          return prev;
        });
      }, 0);

      try {
        await requestDeletePnLShareImage({
          wallet_address: wallet?.solanaAddress ?? '',
          imagePath: deletedImagePath,
        });
        toast.success(t('Image deleted successfully'));
        await new Promise((resolve) => setTimeout(resolve, 3000));
        refetchBackgroundList();
      } catch (error) {
        console.error(error);
        toast.error(t('Failed to delete image'));
      }
    },
    [backgroundList, refetchBackgroundList, t, wallet?.solanaAddress],
  );

  useEffect(() => {
    if ((backgroundListRes?.images ?? []).length > 0) {
      setBackgroundList([
        ...defaultBackgroundList,
        ...backgroundListRes.images.map((i) => ({
          isDefault: false,
          image: i.imageUrl,
          imagePath: i.imagePath,
        })),
      ]);
    }
  }, [backgroundListRes]);

  return (
    <PNLShareContext.Provider
      value={{
        data,
        background,
        setBackground,
        backgroundList,
        onDeleteImage,
        containerRef,
        refetchBackgroundList,
      }}
    >
      {children}
    </PNLShareContext.Provider>
  );
};

export const usePNLShareContext = () => {
  return useContext(PNLShareContext);
};
