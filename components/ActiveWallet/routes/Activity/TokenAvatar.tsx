import { ActivityItem } from '@/api/activity';
import TokenImage from './TokenImage';
import SwitchIcon from '@/public/switch.svg';
import { hyperbeatVaultsContractMap } from '@/context/vault/hyperbeat/hyperbeatVaultsContractMap';
import { cn } from '@/lib/utils';
import IconBank from '@/public/bank.svg';

const TokenAvatar = ({
  activity,
  mainSize = 'size-16',
  // upIconSize = 'size-6',
  // downIconSize = 'size-7',
  // spacing = '5',
}: {
  activity: ActivityItem;
  mainSize?: string;
  upIconSize?: string;
  downIconSize?: string;
  spacing?: string;
}) => {
  return (
    <div className="relative">
      <div className={mainSize}>
        {['borrow', 'repay', 'add_margin', 'liquidation'].includes(
          activity.activity_type,
        ) ? (
          <div className="flex items-center justify-center rounded-full bg-white/5">
            <IconBank className={mainSize} />
          </div>
        ) : ['vault_deposit', 'vault_withdraw'].includes(
            activity.activity_type,
          ) && activity.metadata?.vault_type === 'Hyperbeat' ? (
          (() => {
            const vault = hyperbeatVaultsContractMap.get(
              activity.metadata?.share_token?.toLowerCase() ?? '',
            );
            if (!vault?.imageUrl) {
              return (
                <TokenImage
                  image={activity.token_image}
                  symbol={activity.token_symbol ?? activity.token_mint}
                  className={mainSize}
                />
              );
            }
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vault.imageUrl}
                alt={vault.name ?? 'Vault'}
                className={cn(
                  mainSize,
                  'flex size-8 items-center justify-center rounded-full bg-black',
                )}
              />
            );
          })()
        ) : activity.activity_type === 'swap' ? (
          <div className="relative">
            <TokenImage
              image={activity.buy_token_image}
              symbol={activity.buy_token}
              className={`${mainSize}`}
            />
            {/* <TokenImage
              image={activity.token_image}
              symbol={activity.token_symbol ?? activity.token_mint}
              className={`relative right-${spacing} ${mainSize}`}
            />
            <TokenImage
              image={activity.base_image}
              symbol={activity.base_symbol ?? activity.base_mint}
              className={`absolute left-5 left-${spacing} bottom-0 ${mainSize}`}
            /> */}
          </div>
        ) : activity.category === 'perp_trade' ? (
          <div className="relative">
            {/* <TokenImage
              image={
                activity.side === 'Sell'
                  ? activity.token_image
                  : activity.base_image
              }
              symbol={
                activity.side === 'Sell'
                  ? (activity.token_symbol ?? activity.token_mint)
                  : (activity.base_symbol ?? activity.base_mint)
              }
              className={`relative right-${spacing} ${mainSize}`}
            /> */}
            <TokenImage
              image={
                // activity.side === 'Sell'
                //   ? activity.base_image
                //   :
                activity.token_image
              }
              symbol={
                // activity.side === 'Sell'
                //   ? (activity.base_symbol ?? activity.base_mint)
                //   :
                activity.token_symbol ?? activity.token_mint
              }
              className={mainSize}
              // className={`absolute left-5 left-${spacing} bottom-0 ${mainSize}`}
            />
          </div>
        ) : activity.category === 'margin_mode_change' ? (
          <SwitchIcon className={mainSize} />
        ) : (
          <TokenImage
            image={activity.token_image}
            symbol={activity.token_symbol ?? activity.token_mint}
            className={mainSize}
          />
        )}
      </div>
      {/* {(activity.activity_type === 'receive' ||
        activity.activity_type === 'send' ||
        activity.category === 'deposit' ||
        activity.category === 'withdraw') && (
        <div
          className={`absolute -right-1 -bottom-1 flex items-center justify-center rounded-full`}
        >
          {activity.activity_type === 'send' ||
          activity.category === 'withdraw' ? (
            <ArrowCircleUpIcon className={upIconSize} />
          ) : (
            <ArrowCircleDownIcon className={downIconSize} />
          )}
        </div>
      )} */}
    </div>
  );
};

export default TokenAvatar;
