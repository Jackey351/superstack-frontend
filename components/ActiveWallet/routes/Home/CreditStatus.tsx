import Tooltip from '@/components/Tooltip';
import { LTVStatus } from '@/lib/ltvStatus';
import { useAtomValue } from 'jotai';
import { creditPositionsAtom } from '../../atoms';
// import { useTranslations } from 'next-intl';
import numbro from 'numbro';
const safe_icon = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <mask
      id="mask0_16201_75134"
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="14"
      height="14"
    >
      <rect width="14" height="14" fill="#D9D9D9" />
    </mask>
    <g mask="url(#mask0_16201_75134)">
      <path
        d="M6.18464 9.68268L10.2971 5.57018L9.48047 4.75352L6.18464 8.04935L4.52214 6.38685L3.70547 7.20352L6.18464 9.68268ZM7.0013 12.8327C6.19436 12.8327 5.43602 12.6796 4.7263 12.3733C4.01658 12.0671 3.39922 11.6514 2.87422 11.1264C2.34922 10.6014 1.93359 9.98407 1.62734 9.27435C1.32109 8.56463 1.16797 7.80629 1.16797 6.99935C1.16797 6.1924 1.32109 5.43407 1.62734 4.72435C1.93359 4.01463 2.34922 3.39727 2.87422 2.87227C3.39922 2.34727 4.01658 1.93164 4.7263 1.62539C5.43602 1.31914 6.19436 1.16602 7.0013 1.16602C7.80825 1.16602 8.56658 1.31914 9.2763 1.62539C9.98602 1.93164 10.6034 2.34727 11.1284 2.87227C11.6534 3.39727 12.069 4.01463 12.3753 4.72435C12.6815 5.43407 12.8346 6.1924 12.8346 6.99935C12.8346 7.80629 12.6815 8.56463 12.3753 9.27435C12.069 9.98407 11.6534 10.6014 11.1284 11.1264C10.6034 11.6514 9.98602 12.0671 9.2763 12.3733C8.56658 12.6796 7.80825 12.8327 7.0013 12.8327ZM7.0013 11.666C8.30408 11.666 9.40755 11.2139 10.3117 10.3098C11.2159 9.4056 11.668 8.30213 11.668 6.99935C11.668 5.69657 11.2159 4.5931 10.3117 3.68893C9.40755 2.78477 8.30408 2.33268 7.0013 2.33268C5.69852 2.33268 4.59505 2.78477 3.69089 3.68893C2.78672 4.5931 2.33464 5.69657 2.33464 6.99935C2.33464 8.30213 2.78672 9.4056 3.69089 10.3098C4.59505 11.2139 5.69852 11.666 7.0013 11.666Z"
        fill="#04DF74"
      />
    </g>
  </svg>
);

const warning_icon = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <mask
      id="mask0_16201_75144"
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="14"
      height="14"
    >
      <rect width="14" height="14" fill="#D9D9D9" />
    </mask>
    <g mask="url(#mask0_16201_75144)">
      <path
        d="M0.582031 12.2493L6.9987 1.16602L13.4154 12.2493H0.582031ZM2.59453 11.0827H11.4029L6.9987 3.49935L2.59453 11.0827ZM6.9987 10.4993C7.16398 10.4993 7.30252 10.4434 7.41432 10.3316C7.52613 10.2198 7.58203 10.0813 7.58203 9.91602C7.58203 9.75074 7.52613 9.6122 7.41432 9.50039C7.30252 9.38859 7.16398 9.33268 6.9987 9.33268C6.83342 9.33268 6.69488 9.38859 6.58307 9.50039C6.47127 9.6122 6.41536 9.75074 6.41536 9.91602C6.41536 10.0813 6.47127 10.2198 6.58307 10.3316C6.69488 10.4434 6.83342 10.4993 6.9987 10.4993ZM6.41536 8.74935H7.58203V5.83268H6.41536V8.74935Z"
        fill="#FFD024"
      />
    </g>
  </svg>
);

const at_risk_icon = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <mask
      id="mask0_16201_75154"
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="14"
      height="14"
    >
      <rect width="14" height="14" fill="#D9D9D9" />
    </mask>
    <g mask="url(#mask0_16201_75154)">
      <path
        d="M7.0013 9.91602C7.16658 9.91602 7.30512 9.86011 7.41693 9.74831C7.52873 9.6365 7.58464 9.49796 7.58464 9.33268C7.58464 9.16741 7.52873 9.02886 7.41693 8.91706C7.30512 8.80525 7.16658 8.74935 7.0013 8.74935C6.83602 8.74935 6.69748 8.80525 6.58568 8.91706C6.47387 9.02886 6.41797 9.16741 6.41797 9.33268C6.41797 9.49796 6.47387 9.6365 6.58568 9.74831C6.69748 9.86011 6.83602 9.91602 7.0013 9.91602ZM6.41797 7.58268H7.58464V4.08268H6.41797V7.58268ZM7.0013 12.8327C6.19436 12.8327 5.43602 12.6796 4.7263 12.3733C4.01658 12.0671 3.39922 11.6514 2.87422 11.1264C2.34922 10.6014 1.93359 9.98407 1.62734 9.27435C1.32109 8.56463 1.16797 7.80629 1.16797 6.99935C1.16797 6.1924 1.32109 5.43407 1.62734 4.72435C1.93359 4.01463 2.34922 3.39727 2.87422 2.87227C3.39922 2.34727 4.01658 1.93164 4.7263 1.62539C5.43602 1.31914 6.19436 1.16602 7.0013 1.16602C7.80825 1.16602 8.56658 1.31914 9.2763 1.62539C9.98602 1.93164 10.6034 2.34727 11.1284 2.87227C11.6534 3.39727 12.069 4.01463 12.3753 4.72435C12.6815 5.43407 12.8346 6.1924 12.8346 6.99935C12.8346 7.80629 12.6815 8.56463 12.3753 9.27435C12.069 9.98407 11.6534 10.6014 11.1284 11.1264C10.6034 11.6514 9.98602 12.0671 9.2763 12.3733C8.56658 12.6796 7.80825 12.8327 7.0013 12.8327ZM7.0013 11.666C8.30408 11.666 9.40755 11.2139 10.3117 10.3098C11.2159 9.4056 11.668 8.30213 11.668 6.99935C11.668 5.69657 11.2159 4.5931 10.3117 3.68893C9.40755 2.78477 8.30408 2.33268 7.0013 2.33268C5.69852 2.33268 4.59505 2.78477 3.69089 3.68893C2.78672 4.5931 2.33464 5.69657 2.33464 6.99935C2.33464 8.30213 2.78672 9.4056 3.69089 10.3098C4.59505 11.2139 5.69852 11.666 7.0013 11.666Z"
        fill="#FF5765"
      />
    </g>
  </svg>
);

export const CreditStatusIcon = ({
  status,
}: {
  status: LTVStatus | undefined;
}) => {
  return (
    <div>
      {status === LTVStatus.Safe && safe_icon}
      {status === LTVStatus.Warning && warning_icon}
      {status === LTVStatus.AtRisk && at_risk_icon}
    </div>
  );
};

export const CreditStatus = () => {
  const creditPositions = useAtomValue(creditPositionsAtom);
  // const t = useTranslations();

  return (
    <Tooltip
      trigger={
        <div>
          <CreditStatusIcon status={creditPositions.status} />
        </div>
      }
    >
      <div className="max-w-[200px] text-pretty">
        {creditPositions.status === LTVStatus.Safe && (
          <span>
            Margin is safe. LTV:{' '}
            {numbro(creditPositions.currentLtv).format({
              mantissa: 8,
              output: 'percent',
              trimMantissa: true,
              thousandSeparated: true,
            })}
          </span>
        )}
        {creditPositions.status === LTVStatus.Warning && (
          <span>
            Margin is tightening. Consider adding collateral or repaying. LTV:
            {numbro(creditPositions.currentLtv).format({
              mantissa: 8,
              output: 'percent',
              trimMantissa: true,
              thousandSeparated: true,
            })}
          </span>
        )}
        {creditPositions.status === LTVStatus.AtRisk && (
          <span>
            Margin is close to liquidation. Add collateral or repay immediately.
            LTV:{' '}
            {numbro(creditPositions.currentLtv).format({
              mantissa: 8,
              output: 'percent',
              trimMantissa: true,
              thousandSeparated: true,
            })}
          </span>
        )}
      </div>
    </Tooltip>
  );
};
