// import { ActivityItem } from '@/api/activity';
// import { useActiveWallet } from '@/context/wallet';
// import { useMisc } from '@/hooks/use-misc';
// import { useVault } from '@/hooks/use-vault';
// import { useCallback } from 'react';
// import { activityTypeMap } from './utils';
// import { useTranslations } from 'next-intl';
// import { cn, formatAddress, formatTokenAddressOrSymbol } from '@/lib/utils';
// import { formatNumber } from '@/components/DisplayNumber';
// import { isAddress as isEVMAddress } from 'viem';
// import numeral from 'numeral';

// export interface ParsedActivityItem {
//   activity: ActivityItem;
//   title: string;
//   from?: {
//     address: string;
//     name: string;
//     amount: string;
//     symbol: string;
//   };
//   to?: {
//     address: string;
//     name: string;
//     amount: string;
//     symbol: string;
//   };
//   amount?: {
//     value: string;
//     symbol: string;
//   };
//   leverage?: {
//     value: string;
//     type: string
//   }
// }

// export function useParseActivityItem() {
//   const t = useTranslations();
//   const { wallet, hyperliquidSubAccounts } = useActiveWallet();
//   const { accountName } = useMisc();
//   const {
//     vault: { vaultList },
//     stake: { validatorsList },
//   } = useVault();

//   const parseActivity = useCallback(
//     (activity: ActivityItem) => {
//       let parsedActivity: ParsedActivityItem | null = null;
//       switch (activity.activity_type) {
//         case 'transfer': {
//           parsedActivity = {
//             activity,
//             title: t('Transfer'),
//             amount: {
//               value: formatNumber({
//                 amount: activity.token_ui_amount ?? 0,
//                 optionalMantissa: true,
//               }),
//               symbol: formatTokenAddressOrSymbol(
//                 activity.token_symbol ?? activity.token_mint,
//               ),
//             },
//           };
//           break;
//         }
//         case 'swap': {
//           parsedActivity = {
//             activity,
//             title: t('Convert'),
//             from: {
//               address: '',
//               name: activity.sell_token,
//               amount:
//                 '-' +
//                 formatNumber({
//                   amount: activity.sell_amount ?? 0,
//                   optionalMantissa: true,
//                 }),
//               symbol: (() => {
//                 let symbol = activity.sell_token;
//                 if (
//                   !activity.from_address &&
//                   !activity.to_address &&
//                   activity.metadata?.account_type
//                 ) {
//                   symbol += ` (${activity.metadata?.account_type === 'perp' ? t('Perps') : t('Spot')})`;
//                 } else if (
//                   activity.from_address &&
//                   activity.to_address &&
//                   isEVMAddress(activity.from_address)
//                 ) {
//                   if (
//                     !activity.metadata?.account_type ||
//                     activity.metadata?.account_type === 'perp'
//                   ) {
//                     symbol += ` (${t('Perps')})`;
//                   } else if (activity.metadata?.account_type === 'spot') {
//                     symbol += ` (${t('Spot')})`;
//                   }
//                 }
//                 return symbol
//               })(),
//             },
//             to: {
//               address: '',
//               name: activity.buy_token,
//               amount: formatNumber({
//                 amount:
//                   numeral(activity.buy_amount ?? 0)
//                     .subtract(
//                       activity.fee_token === activity.buy_token && activity.fee
//                         ? activity.fee
//                         : 0,
//                     )
//                     .value() ?? 0,
//                 optionalMantissa: true,
//               }),
//               symbol: (() => {
//                 let symbol = activity.buy_token
//                 if (
//                   !activity.from_address &&
//                   !activity.to_address &&
//                   activity.metadata?.account_type
//                 ) {
//                   symbol += ` (${activity.metadata?.account_type === 'perp' ? t('Perps') : t('Spot')})`;
//                 } else if (
//                   activity.from_address &&
//                   activity.to_address &&
//                   isEVMAddress(activity.to_address)
//                 ) {
//                   if (
//                     !activity.metadata?.account_type ||
//                     activity.metadata?.account_type === 'perp'
//                   ) {
//                     symbol += ` (${t('Perps')})`;
//                   } else if (activity.metadata?.account_type === 'spot') {
//                     symbol += ` (${t('Spot')})`;
//                   }
//                 }
//                 return symbol
//               })()
//             },

//           };
//           break;
//         }
//         case 'margin_change': {
//           const map: Record<string, string> = {
//             margin_increase: t('Margin Increase'),
//             margin_decrease: t('Margin Decrease'),
//             margin_adjustment: t('Margin Adjustment'),
//             leverage_adjustment: t('Leverage Adjustment'),
//             margin_mode_change: t('Margin Mode Change'),
//           };
//           parsedActivity = {
//             activity,
//             title: map[activity.category],
//             amount: {
//               value: formatNumber({
//                 amount: activity.token_ui_amount ?? 0,
//                 optionalMantissa: true,
//               }),
//             },
//           };
//           break;
//         }
//       }
//       return parsedActivity;
//     },
//     [t],
//   );

//   return parseActivity;
// }
