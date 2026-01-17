import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useActiveWallet } from '@/context/wallet';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { hyperliquidService } from '@/services/hyperliquid';
// import {
//   getAccountList,
//   initializeAccountInfo,
//   lighterService,
// } from '@/services/lighter';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FC, useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

const CreateOrEditSubAccountModal: FC<{
  trigger: React.ReactNode;
  initialName?: string;
  subAccountAddress?: string;
}> = ({ initialName, subAccountAddress, trigger }) => {
  const t = useTranslations();
  const { refetchHyperliquidSubAccounts, wallet } = useActiveWallet();
  const [name, setName] = useState(initialName ?? '');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  // const lighterAccountList = getAccountList();

  // const createLighterSubaccount = useCallback(
  //   async (metadata: { name: string; description: string }) => {
  //     try {
  //       const accountIndex = lighterAccountList[0].account_index;
  //       const nonce = await lighterService.nextNonce({
  //         account_index: accountIndex,
  //         api_key_index: 0,
  //       });
  //       const res = await wallet?.walletAPI?.lighterBuildTransaction({
  //         type: 'CreateSubAccount',
  //         data: {
  //           from_account_index: accountIndex,
  //           api_key_index: 0,
  //           expired_at: Date.now() + 10 * 60 * 1000,
  //           nonce,
  //           account_index: accountIndex,
  //         },
  //       });
  //       await lighterService.sendTx({
  //         tx_type: res?.tx_type ?? 0,
  //         tx_info: res?.tx_info ?? '',
  //       });
  //       const accountList = await initializeAccountInfo(
  //         wallet?.ethereumAddress ?? '',
  //       );
  //       const target_account_index =
  //         accountList?.slice(-1)[0].account_index ?? 0;

  //       await lighterService.setAccountMetadata({
  //         master_account_index: accountIndex,
  //         target_account_index,
  //         api_key_index: 0,
  //         metadata,
  //       });
  //       initializeAccountInfo(wallet?.ethereumAddress ?? '');
  //     } catch (_error) {
  //       toast.error(t('lighter_sub_account_created_failed'));
  //     }
  //   },
  //   [lighterAccountList, t, wallet?.ethereumAddress, wallet?.walletAPI],
  // );

  const handleSubmit = useCallback(async () => {
    setIsLoading(true);
    const loadingToast = subAccountAddress
      ? toast.loading(t('updatingSubAccountToast'))
      : toast.loading(t('creatingSubAccountToast'));
    try {
      const finalName = name.trim();
      if (finalName.length < 3) {
        throw t('sub_account_name_length_restriction');
      }
      if (subAccountAddress) {
        const res = await hyperliquidService.orders?.subAccountModify(
          {
            subAccountUser: subAccountAddress as `0x${string}`,
            name: finalName,
          },
          {
            mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
            isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
          },
        );
        processHyperliquidError(res);
        toast.success(t('sub_account_updated_successfully'), {
          id: loadingToast,
        });
      } else {
        const res = await hyperliquidService.orders?.createSubAccount(
          {
            name: finalName,
          },
          {
            mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
            isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
          },
        );
        // if (!IS_PROD_ENV) {
        //   const subAccounts = await refetchHyperliquidSubAccounts();
        //   const subAccountUser = subAccounts.data?.find(
        //     (account) => account.name === finalName,
        //   )?.subAccountUser;
        //   await createLighterSubaccount({
        //     name,
        //     description: subAccountUser as string,
        //   });
        // }
        processHyperliquidError(res);
        toast.success(t('sub_account_created_successfully'), {
          id: loadingToast,
        });
      }

      setIsOpen(false);
    } catch (error) {
      console.error(error);
      toast.error(
        (error as Error)?.message ||
          String(error) ||
          (subAccountAddress
            ? t('sub_account_updated_failed')
            : t('sub_account_created_failed')),
        {
          id: loadingToast,
        },
      );
    } finally {
      setIsLoading(false);
      await refetchHyperliquidSubAccounts();
    }
  }, [
    name,
    refetchHyperliquidSubAccounts,
    subAccountAddress,
    t,
    wallet?.ethereumMainAddress,
    wallet?.isMainUnifiedMode,
  ]);

  useEffect(() => {
    setName(initialName ?? '');
  }, [initialName]);
  useEffect(() => {
    if (!isOpen) {
      setName(initialName ?? '');
    }
  }, [isOpen, initialName]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2">
        <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
          <DialogTitle className="relative flex w-full items-center justify-center px-5 text-base font-normal">
            {subAccountAddress
              ? t('Update Sub Account Name')
              : t('Create Sub Account')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 p-4">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('Name')}
            className="h-[48px] text-sm"
            maxLength={20}
          />
          <Button
            className="h-10 w-full rounded-full"
            onClick={handleSubmit}
            disabled={isLoading || !name.trim()}
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            {subAccountAddress ? t('Save Changes') : t('Create')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateOrEditSubAccountModal;
