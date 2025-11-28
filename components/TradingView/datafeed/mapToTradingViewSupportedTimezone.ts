import { Timezone } from '@/public/charting_library/charting_library';

export function mapToTradingViewSupportedTimezone(
  userTimezone: string,
): Timezone {
  // Direct handle UTC/GMT cases
  if (userTimezone === 'UTC' || userTimezone === 'GMT') {
    return 'Etc/UTC';
  }

  // List of supported TradingView timezones
  const supportedTimezones: Timezone[] = [
    // America
    'America/New_York',
    'America/Chicago',
    'US/Mountain',
    'America/Los_Angeles',
    'America/Toronto',
    'America/Vancouver',
    'America/Phoenix',
    'America/Sao_Paulo',

    // Europe
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Europe/Moscow',
    'Europe/Zurich',

    // Asia
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Asia/Hong_Kong',
    'Asia/Singapore',
    'Asia/Seoul',

    // Australia
    'Australia/Sydney',
    'Australia/Perth',
  ];

  // Check if the timezone is directly supported
  if (supportedTimezones.includes(userTimezone as Timezone)) {
    return userTimezone as Timezone;
  }

  // Try to match by region
  const region = userTimezone.split('/')[0];
  for (const timezone of supportedTimezones) {
    if (timezone.startsWith(region)) {
      return timezone;
    }
  }

  // Default to UTC if no match found
  return 'Etc/UTC';
}
