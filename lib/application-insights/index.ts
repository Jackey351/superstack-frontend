import { ApplicationInsights } from '@microsoft/applicationinsights-web';
import type {
  ICustomProperties,
  IAutoExceptionTelemetry,
  IEventTelemetry,
  IPageViewTelemetry,
} from '@microsoft/applicationinsights-web';
import { appInsightsConnectionString, appInsightsRoleName } from '@/constants';

let appInsights: ApplicationInsights | null = null;

export const initialize = () => {
  if (appInsightsConnectionString) {
    appInsights = new ApplicationInsights({
      config: {
        connectionString: appInsightsConnectionString,
        autoTrackPageVisitTime: true,
        enableUnhandledPromiseRejectionTracking: true,
        correlationHeaderExcludedDomains: [],
      },
    });
    appInsights.loadAppInsights();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const telemetryInitializer = (envelope: any) => {
      envelope.tags = envelope.tags || {};
      envelope.tags['ai.cloud.role'] = appInsightsRoleName;
    };
    appInsights.addTelemetryInitializer(telemetryInitializer);

    console.log('AppInsights initialized');
  }
};

export const trackEvent = (
  event: IEventTelemetry,
  customProperties?: ICustomProperties,
) => {
  appInsights?.trackEvent?.(event, customProperties);
};

export const trackPageView = (pageView: IPageViewTelemetry) => {
  appInsights?.trackPageView?.(pageView);
};

export const trackException = (
  exception: Error | IAutoExceptionTelemetry,
  customProperties?: ICustomProperties,
) => {
  appInsights?.trackException?.(
    {
      exception,
    },
    customProperties,
  );
};
