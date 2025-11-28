import { Button } from '@/components/ui/button';
import { useActiveWallet } from '@/context/wallet';
import { IS_PROD_ENV } from '@/constants';
import React from 'react';
import axios from 'axios';
import { toast } from 'sonner';

const HyperliquidFaucet = () => {
  const { wallet } = useActiveWallet();

  if (IS_PROD_ENV) {
    return null;
  }

  return (
    <div>
      <div className="hover:bg-white-200 flex h-14 cursor-pointer items-center justify-between px-4">
        <span className="flex flex-col text-[15px]">
          <span>Hyperliquid Faucet</span>
        </span>
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="text"
            onClick={() => {
              axios
                .post('https://api.hyperliquid-testnet.xyz/info', {
                  type: 'claimDrip',
                  user: wallet?.ethereumMainAddress ?? '',
                })
                .then((res) => {
                  toast.info(res.data);
                })
                .catch((err) => {
                  toast.error(
                    err?.response?.data?.message ??
                      err?.message ??
                      'Failed to claim USDC',
                  );
                });
            }}
          >
            Claim 1000 USDC
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HyperliquidFaucet;
