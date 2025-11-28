import { request } from '@/lib/request';

export function fetchPnLShareImageList(params: { wallet_address: string }) {
  return request.get<{
    images: Array<{
      imagePath: string;
      imageUrl: string;
      imageType: 'default' | 'custom';
      isSelected: boolean;
      createdAt: number;
    }>;
  }>('/api/pnl/share/images', { params });
}

export function requestUploadPnLShareImage(params: {
  wallet_address: string;
  image: File;
}) {
  const formData = new FormData();
  formData.append('image', params.image);
  return request.post<{
    imagePath: string;
    imageUrl: string;
    message: string;
  }>('/api/pnl/share/images/upload', {
    data: formData,
    params: { wallet_address: params.wallet_address },
  });
}

export function requestDeletePnLShareImage(params: {
  wallet_address: string;
  imagePath: string;
}) {
  return request.delete<{
    success: boolean;
    message: string;
  }>(`/api/pnl/share/images/${params.imagePath}`, {
    params: { wallet_address: params.wallet_address },
  });
}
