import { formatAddress } from '@/lib/utils';

import React, { FC, useMemo, useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { useActiveWallet } from '@/context/wallet';
import { useMisc } from '@/hooks/use-misc';
import { useTranslations } from 'next-intl';
import { useVault } from '@/hooks/use-vault';

const AddressDropDownMenu: FC<{
  address: string;
  className?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formatParams?: any[];
  dropdownMenuContentClassName?: string;
}> = ({ address, className, formatParams, dropdownMenuContentClassName }) => {
  const t = useTranslations();
  const addressList = address.split(',');
  const first = addressList[0] ?? '';
  const [open, setOpen] = useState(false);
  const { wallet, hyperliquidSubAccounts } = useActiveWallet();
  const {
    vault: { userLeadingVaults },
  } = useVault();
  const { accountName } = useMisc();

  const addressName = useMemo(() => {
    if (wallet?.ethereumMainAddress === first) {
      return `${accountName} (${t('Master')})`;
    }
    const subAccount = hyperliquidSubAccounts.find(
      (subAccount) => subAccount.subAccountUser === first,
    );
    if (subAccount) {
      return subAccount.name;
    }
    const vault = userLeadingVaults.data.find(
      (vault) => vault.address === first,
    );
    if (vault) {
      return vault.name;
    }
    return formatAddress(first, ...(formatParams ?? []));
  }, [
    t,
    accountName,
    first,
    formatParams,
    hyperliquidSubAccounts,
    userLeadingVaults.data,
    wallet?.ethereumMainAddress,
  ]);

  return (
    <>
      {addressList.length === 1 ? (
        addressName
      ) : addressList.length > 1 ? (
        <>
          <div
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            className={`inline-block ${className}`}
          >
            <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
              <DropdownMenuTrigger asChild>
                <span>{addressName}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent className={dropdownMenuContentClassName}>
                {addressList.map((address) => (
                  <DropdownMenuItem key={address}>
                    {formatAddress(address, ...(formatParams ?? []))}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      ) : null}
    </>
  );
};

export default AddressDropDownMenu;
