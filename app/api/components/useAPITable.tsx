import React, { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  BasicTextCell,
  BasicTextHeader,
} from '@/components/TradingTables/cells/BasicText';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import {
  ApiKeyListItem,
  requestActivateOrDeactivateApiKey,
  requestDeleteApiKey,
  requestListApiKeys,
} from '@/api/apiKey';
import dayjs from 'dayjs';
import { Button } from '@/components/ui/button';
//
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import CopyIcon from '@/components/CopyIcon';
import ErrorIcon from '@/public/error.svg';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';

const formatDate = ([Y, D, h, m, s, ns]: number[]) =>
  dayjs(
    new Date(Date.UTC(Y, 0, 1, h, m, s, ns / 1e6) + (D - 1) * 864e5),
  ).format('YYYY-MM-DD HH:mm:ss');

const DeleteApiKeyDialogCell: React.FC<{
  row: ApiKeyListItem;
  onDeleted: () => void;
}> = ({ row, onDeleted }) => {
  const [open, setOpen] = useState(false);
  const [confirmId, setConfirmId] = useState('');
  const [loading, setLoading] = useState(false);
  const t = useTranslations();
  const onDelete = async () => {
    try {
      if (loading) return;
      setLoading(true);
      await requestDeleteApiKey(row.id);
      toast.success(t('Deleted'));
      setOpen(false);
      setConfirmId('');
      onDeleted();
    } catch (e) {
      console.error(e);
      toast.error(t('Deletion failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="destructive"
        className="h-7 px-2 font-sans text-xs text-red-100"
        onClick={() => setOpen(true)}
      >
        {t('Delete')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="h-auto w-full gap-0 rounded-xl border-white/5 bg-white/5 p-0 backdrop-blur-[50px] md:w-100">
          <DialogHeader>
            <DialogTitle className="p-5 text-base font-normal">
              {t('Delete API Key')}
            </DialogTitle>
          </DialogHeader>
          <div className="mx-4 space-y-4 pb-4">
            <div className="border-white-100 flex items-center gap-3 rounded-lg border bg-[#0C0D0DB2] pr-4">
              <div className="relative w-full">
                <div className="absolute top-[10px] left-4 text-[10px] text-slate-500">
                  {t('API Key ID')}
                </div>
                <div className="rounded-lg !border-white/5 px-4 py-2 pt-7 text-sm text-slate-50">
                  {row.id}
                </div>
              </div>
              <CopyIcon value={row.id} iconClassName="text-brand-primary" />
            </div>

            <div className="relative">
              <Input
                placeholder={t('Re-enter API key ID')}
                className={`h-13 rounded-lg !border-white/5 bg-[#0C0D0DB2] px-4 py-[14px] text-sm text-slate-50`}
                value={confirmId}
                onChange={(e) => setConfirmId(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  e.stopPropagation();
                  if (e.key === 'Enter' && confirmId === row.id && !loading) {
                    onDelete();
                  }
                }}
              />
            </div>

            <div className="flex items-center gap-2">
              <ErrorIcon className="size-5 text-red-100" />
              <span className="text-xs text-red-100">
                {t('delete_api_warning')}
              </span>
            </div>

            <Button
              className={cn(
                'h-10 w-full rounded-[100px] !bg-[#FF576533] text-red-100',
                (loading || confirmId !== row.id) && 'opacity-50',
              )}
              disabled={loading || confirmId !== row.id}
              onClick={onDelete}
            >
              {loading && <Loader2 className="mr-2 size-5 animate-spin" />}
              {t('Delete')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export function useAPITable() {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const {
    data: APIKeysDataRes,
    isLoading: APIKeysLoading,
    error: APIKeysError,
    refetch: APIKeysRefetch,
  } = useQuery({
    queryKey: ['api-keys'],
    queryFn: () => requestListApiKeys(),
    enabled: !!wallet?.solanaAddress,
  });

  const onCheckedChange = React.useCallback(
    async (checked: boolean, row: ApiKeyListItem) => {
      try {
        await requestActivateOrDeactivateApiKey(row.id, checked);
        if (checked) {
          toast.success(t('Activated'));
        } else {
          toast.success(t('Deactivated'));
        }
      } catch (error) {
        if (checked) {
          toast.success(t('Activation failed'));
        } else {
          toast.success(t('Deactivation failed'));
        }
        console.error(error);
      }
    },
    [t],
  );

  const APIColumns = useMemo(() => {
    return [
      {
        header: (
          <BasicTextHeader
            title={t('API Name')}
            align="left"
            className="text-slate-500"
          />
        ),
        cell: (row: ApiKeyListItem) => (
          <BasicTextCell
            text={row.name}
            align="left"
            className="block w-40 truncate font-sans text-sm! text-slate-50"
          />
        ),
      },
      {
        header: (
          <BasicTextHeader
            title={t('API Key')}
            align="left"
            className="text-slate-500"
          />
        ),
        cell: (row: ApiKeyListItem) => (
          <BasicTextCell
            text={row.key_prefix}
            align="left"
            className="w-40 text-slate-50"
          />
        ),
      },
      {
        header: (
          <BasicTextHeader
            title={t('Permissions')}
            align="left"
            className="text-slate-500"
          />
        ),
        cell: (row: ApiKeyListItem) => (
          <BasicTextCell
            text={
              row.permissions === 1
                ? t('view')
                : row.permissions === 3
                  ? `${t('trade')}, ${t('view')}`
                  : row.permissions === 5
                    ? `${t('transfer')}, ${t('view')}`
                    : row.permissions === 7
                      ? `${t('trade')}, ${t('transfer')}, ${t('view')}`
                      : ''
            }
            align="left"
            className="w-40 font-sans text-sm! text-slate-50"
          />
        ),
      },
      {
        header: (
          <BasicTextHeader
            title={t('Time Created')}
            align="left"
            className="text-slate-500"
          />
        ),
        cell: (row: ApiKeyListItem) => (
          <BasicTextCell
            text={formatDate(row.created_at)}
            align="left"
            className="w-40 text-slate-50"
          />
        ),
      },
      {
        header: (
          <BasicTextHeader
            title={t('Active')}
            align="left"
            className="text-slate-500"
          />
        ),
        cell: (row: ApiKeyListItem) => {
          return (
            <div className="flex items-center justify-start">
              <Switch
                defaultChecked={row.is_active}
                className="cursor-pointer data-[state=unchecked]:!bg-white/8"
                onCheckedChange={(value) => onCheckedChange(value, row)}
              />
            </div>
          );
        },
      },
      {
        header: null,
        cell: (row: ApiKeyListItem) => {
          return (
            <div className="flex w-20 items-center justify-start gap-2 px-3">
              <DeleteApiKeyDialogCell row={row} onDeleted={APIKeysRefetch} />
            </div>
          );
        },
      },
    ];
  }, [t, onCheckedChange, APIKeysRefetch]);

  return {
    APIColumns,
    APIData: APIKeysDataRes ?? [],
    APILoading: APIKeysLoading,
    APIError: APIKeysError,
    APIRefetch: APIKeysRefetch,
  };
}
