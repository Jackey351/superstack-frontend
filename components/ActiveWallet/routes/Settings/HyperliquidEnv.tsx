import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { IS_PROD_ENV, isHyperliquidTestnet } from '@/constants';
import React, { useCallback, useState } from 'react';

const HyperliquidEnv = () => {
  const [isTestnet, setIsTestnet] = useState(isHyperliquidTestnet());

  const handleChange = useCallback((checked: boolean) => {
    setIsTestnet(checked);
    localStorage.setItem('useHyperliquidTestnet', checked.toString());
    window.location.reload();
  }, []);

  if (IS_PROD_ENV) {
    return null;
  }

  return (
    <div>
      <div className="hover:bg-white-200 flex h-14 cursor-pointer items-center justify-between px-4">
        <span className="flex flex-col text-[15px]">
          <span>Hyperliquid Env (Debug Only)</span>
          <span className="text-xs text-slate-500">
            This switch is only shown in sit and uat environments.
          </span>
        </span>
        <div className="flex items-center space-x-2">
          <Switch
            id="hyperliquid-env"
            checked={isTestnet}
            onCheckedChange={handleChange}
            className="cursor-pointer data-[state=unchecked]:!bg-white/8 [&>span]:bg-slate-100"
          />
          <Label htmlFor="hyperliquid-env">
            {isTestnet ? 'Testnet' : 'Mainnet'}
          </Label>
        </div>
      </div>
    </div>
  );
};

export default HyperliquidEnv;
