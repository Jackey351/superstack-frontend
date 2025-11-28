import DisplayNumber from '@/components/DisplayNumber';
import {
  useAllVaultPositions,
  VaultOrStakeItem,
} from '@/context/vault/useAllVaultPositions';
import { useActiveWallet } from '@/context/wallet';
import { cn } from '@/lib/utils';
import StakingIcon from '@/public/validator.svg';
import VaultIcon from '@/public/vault.svg';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import numbro from 'numbro';

const VaultList = () => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const { data: allVaultPositions } = useAllVaultPositions();

  const router = useRouter();

  const handleClick = (item: VaultOrStakeItem) => {
    if (item.href) {
      router.push(item.href);
    }
    window.dispatchEvent(new Event('wallet-close'));
  };

  if (
    allVaultPositions.length === 0 ||
    !wallet?.isHyperliquidMainEthereumAddress
  )
    return null;

  return (
    <>
      <p className="mb-1 px-4 text-sm text-slate-500">{t('Vaults')}</p>
      <div className="flex flex-col items-center gap-0">
        {allVaultPositions.map((item) => (
          <div
            key={item.address}
            className="hover:bg-white-200 flex h-16 w-full shrink-0 cursor-pointer items-center justify-between gap-2 overflow-hidden px-4 py-2.5"
            onClick={() => handleClick(item)}
          >
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-full bg-white/10">
                {item.icon ? (
                  item.icon
                ) : item.type === 'vault' ? (
                  <VaultIcon className="size-4" />
                ) : (
                  <StakingIcon className="size-3.5" />
                )}
              </div>
              <div className="flex flex-col justify-between overflow-hidden">
                <div className="max-w-[200px] truncate text-slate-50">
                  {item.name}
                </div>
                {item.address === 'hype' && (
                  <div className="overflow-hidden text-sm text-ellipsis whitespace-nowrap text-slate-500">
                    {numbro(item.amount).format({
                      trimMantissa: true,
                      thousandSeparated: true,
                    })}{' '}
                    HYPE
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col">
              {item.amountInUSD ? (
                <DisplayNumber
                  amount={item.amountInUSD}
                  prefix="$"
                  className="text-right"
                />
              ) : (
                '-'
              )}
              {item.pnl24h !== undefined && (
                <DisplayNumber
                  amount={item.pnl24h}
                  className={cn('text-right text-sm text-slate-50', {
                    'text-green-400': Number(item.pnl24h) > 0,
                    'text-slate-500': Number(item.pnl24h) === 0,
                    'text-red-400': Number(item.pnl24h) < 0,
                  })}
                  showSign
                  prefix="$"
                />
              )}
              {item.pnlPercentage24h !== undefined && (
                <DisplayNumber
                  amount={item.pnlPercentage24h}
                  className={cn('text-right text-sm text-slate-50', {
                    'text-green-400': Number(item.pnlPercentage24h) > 0,
                    'text-slate-500': Number(item.pnlPercentage24h) === 0,
                    'text-red-400': Number(item.pnlPercentage24h) < 0,
                  })}
                  showSign
                  suffix="%"
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default VaultList;
