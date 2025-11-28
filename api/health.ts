import { request } from '@/lib/request';

export function getHealth() {
  return request.get<{ status: string }>('/api/health');
}
