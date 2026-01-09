'use client';

import React, { FC, useContext, useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useCreateAPIContext } from './context';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { ApiKeyCreateResponse, requestCreateApiKey } from '@/api/apiKey';
import { APITableContext } from '../context/APITableContext';
import { Checkbox } from '@/components/ui/checkbox';
import { cn, futureDaysAsArray } from '@/lib/utils';
import CopyIcon from '@/components/CopyIcon';
import { toast } from 'sonner';
import { isIP } from 'is-ip';
import isCidr from 'is-cidr';
import { Loader2 } from 'lucide-react';
// import SelectField from '@/components/SelectField';

const CreateAPIDialog: FC<{ showSignInButton?: boolean }> = () => {
  const { isOpen, handleClose } = useCreateAPIContext();
  const [APIName, setAPIName] = useState('');
  const [IPWhitelist, setIPWhitelist] = useState('');
  const [isIPWhitelistInputError, setIsIPWhitelistInputError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [APIRes, setAPIRes] = useState<ApiKeyCreateResponse>();
  const t = useTranslations();
  const { refetch } = useContext(APITableContext);
  const [checkedList, setCheckedList] = useState([true, false, false]);
  const [daysUntilExpiration, setDaysUntilExpiration] = React.useState('30000');

  const handleInputChange = (
    e: { target: { value: string } },
    title: string,
  ) => {
    const value = e.target.value;
    if (title === 'name') {
      setAPIName(value);
    } else if (title === 'IP') {
      if (value) {
        const res = e.target.value
          .split(',')
          .every((item) => isIP(item) || isCidr(item));
        setIsIPWhitelistInputError(!res);
        setIPWhitelist(value);
      } else {
        setIsIPWhitelistInputError(false);
        setIPWhitelist('');
      }
    } else {
      setDaysUntilExpiration(value);
    }
  };

  const handleCreateAPIKey = async () => {
    try {
      if (isLoading) {
        return;
      }
      setIsLoading(true);
      let permissions;
      if (!checkedList[1] && !checkedList[2]) {
        permissions = 1;
      } else if (checkedList[1] && !checkedList[2]) {
        permissions = 3;
      } else if (!checkedList[1] && checkedList[2]) {
        permissions = 5;
      } else if (checkedList[1] && checkedList[2]) {
        permissions = 7;
      }

      const res = await requestCreateApiKey({
        name: APIName,
        expires_at: futureDaysAsArray(Number(daysUntilExpiration)),
        ...(IPWhitelist && { ip_whitelist: IPWhitelist.split(',') }),
        permissions,
      });
      setAPIRes(res);
      toast.success(t('API successfully created!'));
      refetch();
    } catch (error) {
      console.error(error);
      toast.error(t('API_creation_failed_warning'));
    } finally {
      setIsLoading(false);
    }
  };

  // const handleCopy = useCallback(
  //   (e: React.MouseEvent<HTMLButtonElement>) => {
  //     e.stopPropagation();
  //     if (!APIRes?.api_key) {
  //       return;
  //     }
  //     copy(APIRes.api_key);
  //     toast.success(t('Copied_to_clipboard'));
  //     setCopied(true);

  //     // Reset to copy icon after 2 seconds
  //     setTimeout(() => {
  //       setCopied(false);
  //     }, 2000);
  //   },
  //   [APIRes?.api_key, t],
  // );

  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setAPIRes(undefined);
        setAPIName('');
        setIsIPWhitelistInputError(false);
        setCheckedList([true, false, false]);
      }, 100);
    }
  }, [isOpen]);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={() => handleClose()}>
        <DialogContent
          className="h-auto w-full gap-0 rounded-xl border-white/5 bg-white/5 p-0 backdrop-blur-[50px] md:w-[360px]"
          overlayclassname="bg-black/25 backdrop-blur-[2px]"
          closeclassname="top-4 right-4"
        >
          {APIRes ? (
            <>
              <DialogHeader>
                <DialogTitle className="p-5 text-base font-normal">
                  {t('API Created')}
                </DialogTitle>
              </DialogHeader>
              <div className="mx-4 space-y-[21px] pb-4">
                {/* <div className="text-base text-slate-50">
                  <div className="text-center">{t('Your API key:')}</div>
                  <div className="text-center break-all">{APIRes.api_key}</div>
                  <div className="pt-2 text-center">
                    <Button onClick={handleCopy}>
                      {t('Copy')}
                      {copied ? (
                        <Check className="size-4" />
                      ) : (
                        <Copy className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-slate-500">
                  {t('save_api_key_warning')}
                </div>
                <Button
                  className="h-10 w-full rounded-[100px]"
                  onClick={handleClose}
                >
                  {t('Close')}
                </Button> */}
                <div className="space-y-[14px]">
                  <div className="border-white-100 flex items-center gap-3 rounded-lg border bg-[#0C0D0DB2] pr-4">
                    <div className="relative w-full">
                      <div className="absolute top-[10px] left-4 text-[10px] text-slate-500">
                        {t('API Key Name')}
                      </div>
                      <div
                        className={`rounded-lg !border-white/5 px-4 py-2 pt-7 text-sm text-slate-50`}
                      >
                        {APIRes.name}
                      </div>
                    </div>
                    <CopyIcon
                      value={APIRes.name}
                      iconClassName="text-brand-primary"
                    />
                  </div>
                  <div className="border-white-100 flex items-center gap-3 rounded-lg border bg-[#0C0D0DB2] pr-4">
                    <div className="relative w-full">
                      <div className="absolute top-[10px] left-4 text-[10px] text-slate-500">
                        {t('Private Key')}
                      </div>
                      <div
                        className={`rounded-lg !border-white/5 px-4 py-2 pt-7 text-sm break-all text-slate-50`}
                      >
                        {APIRes.api_key}
                      </div>
                    </div>
                    <CopyIcon
                      value={APIRes.api_key}
                      iconClassName="text-brand-primary"
                    />
                  </div>
                </div>
                <Button
                  className="h-10 w-full rounded-[100px]"
                  onClick={handleClose}
                >
                  {t('I’ve saved my key')}
                </Button>
              </div>
            </>
          ) : (
            <>
              <DialogHeader className="border-white-200 flex h-[52px] w-full justify-center border-b">
                <DialogTitle className="relative flex w-full items-center justify-center text-base">
                  {t('Create API')}
                </DialogTitle>
              </DialogHeader>
              <div className="mx-4 space-y-[22px] pt-4 pb-4">
                <div className="space-y-[14px]">
                  <div className="relative">
                    {APIName && (
                      <div className="absolute top-[10px] left-4 text-[10px] text-slate-500">
                        {t('API Name')}
                      </div>
                    )}
                    <Input
                      placeholder={t('API Name')}
                      className={`h-13 rounded-lg !border-white/5 bg-[#0C0D0DB2] px-4 py-[14px] text-sm text-slate-50 ${APIName && 'pt-7'}`}
                      onChange={(e) => handleInputChange(e, 'name')}
                      onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                        e.stopPropagation();
                        const value = (e.target as HTMLInputElement).value;
                        if (e.key === 'Enter' && value) {
                          handleCreateAPIKey();
                        }
                      }}
                    />
                  </div>
                  <div className="relative">
                    {IPWhitelist && (
                      <div className="absolute top-[10px] left-4 text-[10px] text-slate-500">
                        {t('IP Whitelist')}
                      </div>
                    )}
                    <Input
                      placeholder={t('IP Whitelist')}
                      className={cn(
                        `h-13 rounded-lg bg-[#0C0D0DB2] px-4 py-[14px] text-sm text-slate-50`,
                        IPWhitelist && 'pt-7',
                        isIPWhitelistInputError
                          ? '!border-red-100'
                          : '!border-white/5',
                      )}
                      onChange={(e) => handleInputChange(e, 'IP')}
                      onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                        e.stopPropagation();
                        const value = (e.target as HTMLInputElement).value;
                        if (
                          e.key === 'Enter' &&
                          (!value || (value && !isIPWhitelistInputError))
                        ) {
                          handleCreateAPIKey();
                        }
                      }}
                    />
                  </div>
                  {/* <div className="relative">
                    <SelectField
                      showTitle
                      label={t('Days Until Expiration')}
                      value={daysUntilExpiration}
                      onChange={(v) =>
                        handleInputChange(
                          { target: { value: v } },
                          'daysUntilExpiration',
                        )
                      }
                      options={[
                        { label: '90 days', value: '90' },
                        { label: 'Long term', value: '30000' },
                      ]}
                    />
                  </div> */}
                </div>
                <div className="space-y-[9px]">
                  <div className="flex items-center gap-[9px]">
                    <Checkbox
                      checked={checkedList[0]}
                      className="size-3.5! rounded-xs! border-none !bg-[#0092FFCC] opacity-50"
                    />
                    <div className="text-sm text-slate-500">
                      {t('View (Read Only)')}
                    </div>
                  </div>
                  <div
                    className="flex cursor-pointer items-center gap-[9px]"
                    onClick={() => {
                      setCheckedList([
                        checkedList[0],
                        !checkedList[1],
                        checkedList[2],
                      ]);
                    }}
                  >
                    <Checkbox
                      checked={checkedList[1]}
                      className="size-3.5! cursor-pointer rounded-xs!"
                    />
                    <div
                      className={cn(
                        'text-sm',
                        checkedList[1] ? 'text-slate-50' : 'text-slate-500',
                      )}
                    >
                      {t('Trade (execute trades on your behalf)')}
                    </div>
                  </div>
                  <div
                    className="flex cursor-pointer items-center gap-[9px]"
                    onClick={() => {
                      setCheckedList([
                        checkedList[0],
                        checkedList[1],
                        !checkedList[2],
                      ]);
                    }}
                  >
                    <Checkbox
                      checked={checkedList[2]}
                      className="size-3.5! cursor-pointer rounded-xs!"
                    />
                    <div
                      className={cn(
                        'text-sm',
                        checkedList[2] ? 'text-slate-50' : 'text-slate-500',
                      )}
                    >
                      {t('Transfer (initiate transfer of funds)')}
                    </div>
                  </div>
                </div>
                <Button
                  className="h-10 w-full rounded-[100px]"
                  disabled={isLoading || !APIName || isIPWhitelistInputError}
                  onClick={handleCreateAPIKey}
                >
                  {isLoading && <Loader2 className="size-5 animate-spin" />}
                  {t(isIPWhitelistInputError ? 'Invalid IP Address' : 'Done')}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CreateAPIDialog;
