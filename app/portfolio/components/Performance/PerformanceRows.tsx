import DisplayNumber from '@/components/DisplayNumber';
import PNLShare from '@/components/PNLShare';
import {
  createRowConfig,
  Row,
} from '@/components/TradingPage/components/DetailsInfo/components/Row';
import ShareIcon from '@/public/share_pnl.svg';
import { useMemo, useState } from 'react';
import { useQueryPerpsPortfolio } from '../../hooks/useQueryPerpsPortfolio';
import { useQuerySpotPortfolio } from '../../hooks/useQuerySpotPortfolio';
import {
  PerpsTimeRangeOptions,
  SpotTimeRangeOptions,
  TimeRange,
  VolumeView,
} from '../../types';
import { convertToTimeRange, formatDate } from './utils';
import { useQueryVaultsPortfolio } from '../../hooks/useQueryVaultsPortfolio';

export const AmountRow = ({
  label,
  value,
  isLoading,
  colored,
}: {
  label: React.ReactNode;
  value?: number;
  isLoading: boolean;
  colored?: boolean;
}) => {
  const rowConfig = useMemo(() => {
    return createRowConfig(
      {
        label,
        value:
          value !== undefined ? (
            <DisplayNumber
              trimMantissa={false}
              amount={value}
              prefix="$"
              className="whitespace-nowrap"
              colored={colored}
            />
          ) : (
            <div className="text-slate-500">-</div>
          ),
      },
      isLoading,
    );
  }, [label, value, colored, isLoading]);

  return <Row {...rowConfig} />;
};

export const PnlRow = ({
  type,
  initTimeRange,
  volumeViews,
  label,
  isLoading,
}: {
  type: 'perpsAccount' | 'spotAccount' | 'vaultsAccount';
  volumeViews?: Record<TimeRange, VolumeView>;
  initTimeRange?: TimeRange;
  label: React.ReactNode;
  percentage?: number;
  isLoading: boolean;
}) => {
  const [pnlShareModalOpen, setPnlShareModalOpen] = useState(false);

  const [timeRangeForShare, setTimeRangeForShare] = useState<TimeRange>(
    initTimeRange ?? TimeRange.ALL,
  );
  const currentVolumeView = volumeViews?.[timeRangeForShare];

  const { data: initSpotStats } = useQuerySpotPortfolio(
    initTimeRange ?? TimeRange.ALL,
    {
      enabled: false,
    },
  );
  const { data: initPerpsStats } = useQueryPerpsPortfolio(
    initTimeRange ?? TimeRange.ALL,
    {
      enabled: false,
    },
  );
  const { data: initVaultsStats } = useQueryVaultsPortfolio(
    initTimeRange ?? TimeRange.ALL,
    {
      enabled: false,
    },
  );

  const initStats =
    type === 'spotAccount'
      ? initSpotStats
      : type === 'perpsAccount'
        ? initPerpsStats
        : type === 'vaultsAccount'
          ? initVaultsStats
          : undefined;
  const { data: spotStats } = useQuerySpotPortfolio(timeRangeForShare, {
    enabled: type === 'spotAccount',
  });
  const { data: perpsStats } = useQueryPerpsPortfolio(timeRangeForShare, {
    enabled: type === 'perpsAccount',
  });
  const { data: vaultsStats } = useQueryVaultsPortfolio(timeRangeForShare, {
    enabled: type === 'vaultsAccount',
  });

  const stats =
    type === 'spotAccount'
      ? spotStats
      : type === 'perpsAccount'
        ? perpsStats
        : type === 'vaultsAccount'
          ? vaultsStats
          : undefined;

  const currentPnl = stats?.totalPnl ?? 0;
  const currentPnlPercentage = stats?.totalPnlPercentage ?? 0;

  const rowConfig = useMemo(() => {
    return createRowConfig(
      {
        label,
        value:
          currentPnl !== undefined ? (
            <div className="flex min-w-fit flex-nowrap items-center gap-1">
              <DisplayNumber
                colored
                showSign
                trimMantissa={false}
                amount={initStats?.totalPnl ?? 0}
                prefix="$"
                className="whitespace-nowrap"
              />
              {isFinite(initStats?.totalPnlPercentage ?? 0) && (
                <DisplayNumber
                  colored
                  showSign
                  trimMantissa={false}
                  amount={(initStats?.totalPnlPercentage ?? 0) * 100}
                  prefix="("
                  suffix="%)"
                  className="whitespace-nowrap"
                />
              )}

              {type !== 'vaultsAccount' && (
                <PNLShare
                  trigger={
                    <ShareIcon className="size-5 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50 hover:brightness-120" />
                  }
                  open={pnlShareModalOpen}
                  onOpenChange={(isOpen) => {
                    if (!isOpen) {
                      setPnlShareModalOpen(false);
                    } else {
                      setTimeRangeForShare(initTimeRange ?? TimeRange.ALL);
                      setPnlShareModalOpen(true);
                    }
                  }}
                  data={{
                    type,
                    investedInUSD: currentVolumeView?.invested ?? 0,
                    volumeInUSD: currentVolumeView?.volume ?? 0,
                    pnlInUSD: currentPnl ?? 0,
                    pnlPercentage: currentPnlPercentage * 100,
                    currentTimeRange: timeRangeForShare,
                    timeRanges:
                      type === 'perpsAccount'
                        ? PerpsTimeRangeOptions.map(({ label }) => label)
                        : SpotTimeRangeOptions.map(({ label }) => label),
                    onTimeRangeChange: (timeframe) => {
                      setTimeRangeForShare(
                        convertToTimeRange(timeframe as TimeRange),
                      );
                    },
                  }}
                />
              )}
            </div>
          ) : (
            <div className="text-slate-500">-</div>
          ),
      },
      isLoading,
    );
  }, [
    label,
    currentPnl,
    initStats?.totalPnl,
    initStats?.totalPnlPercentage,
    pnlShareModalOpen,
    type,
    currentVolumeView?.invested,
    currentVolumeView?.volume,
    currentPnlPercentage,
    timeRangeForShare,
    isLoading,
    initTimeRange,
  ]);

  return <Row {...rowConfig} />;
};

export const DateRow = ({
  value,
  label,
  isLoading,
}: {
  value?: number | string;
  label: React.ReactNode;
  isLoading: boolean;
}) => {
  const rowConfig = useMemo(() => {
    return createRowConfig(
      {
        label,
        value: value !== undefined ? formatDate(value) : 'N/A',
      },
      isLoading,
    );
  }, [isLoading, value, label]);

  return <Row {...rowConfig} />;
};

export const AmountWithButtonRow = ({
  label,
  value,
  buttonLabel,
  onButtonClick,
  isLoading,
}: {
  label: React.ReactNode;
  value?: number;
  buttonLabel: string;
  onButtonClick?: () => void;
  isLoading: boolean;
}) => {
  const rowConfig = useMemo(() => {
    return createRowConfig(
      {
        label,
        value:
          value !== undefined ? (
            <div className="flex items-center gap-2">
              <DisplayNumber
                trimMantissa={false}
                amount={value}
                prefix="$"
                className="whitespace-nowrap"
              />
              {onButtonClick && (
                <button
                  onClick={onButtonClick}
                  className="bg-brand-primary/15 text-brand-primary border-brand-primary/5 hover:bg-brand-primary/25 hover:border-brand-primary/10 rounded-md border px-3 py-1 text-sm font-medium transition-all duration-200"
                >
                  {buttonLabel}
                </button>
              )}
            </div>
          ) : (
            <div className="text-slate-500">-</div>
          ),
      },
      isLoading,
    );
  }, [label, value, buttonLabel, onButtonClick, isLoading]);

  return <Row {...rowConfig} />;
};

export const PercentageRow = ({
  label,
  value,
  isLoading,
  colored = false,
}: {
  label: React.ReactNode;
  value?: number;
  isLoading: boolean;
  colored?: boolean;
}) => {
  const rowConfig = useMemo(() => {
    return createRowConfig(
      {
        label,
        value:
          value !== undefined ? (
            <span className={colored ? 'text-green-100' : 'text-slate-50'}>
              {value.toFixed(0)}%
            </span>
          ) : (
            <div className="text-slate-500">-</div>
          ),
      },
      isLoading,
    );
  }, [label, value, colored, isLoading]);

  return <Row {...rowConfig} />;
};
