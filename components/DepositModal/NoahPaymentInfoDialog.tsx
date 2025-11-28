import { NoahBankDepositToOnChainAddressResponse } from '@/api/noah';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FC } from 'react';

interface IProps {
  info: NoahBankDepositToOnChainAddressResponse;
  open: boolean;
  onClose: () => void;
}

const NoahPaymentInfoDialog: FC<IProps> = ({ info, open, onClose }) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Noah Payment Info</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Payment Method</p>
            <p className="text-sm font-medium">{info.PaymentMethodType}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Reference</p>
            <p className="text-sm font-medium">{info.Reference}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Account Number</p>
            <p className="text-sm font-medium">{info.AccountNumber}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Account Holder Name</p>
            <p className="text-sm font-medium">{info.AccountHolderName}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Bank Code</p>
            <p className="text-sm font-medium">{info.BankCode}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Bank Name</p>
            <p className="text-sm font-medium">{info.BankName}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Bank Address</p>
            <p className="text-sm font-medium">{info.BankAddress.Street}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Bank Address</p>
            <p className="text-sm font-medium">{info.BankAddress.Street2}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Bank Address</p>
            <p className="text-sm font-medium">{info.BankAddress.City}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Bank Address</p>
            <p className="text-sm font-medium">{info.BankAddress.PostCode}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Bank Address</p>
            <p className="text-sm font-medium">{info.BankAddress.State}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NoahPaymentInfoDialog;
