import { registerAs } from '@nestjs/config';

function positiveInteger(name: string, value: string | undefined, fallback: number) {
  if (value === undefined || value.trim() === '') {
    return fallback;
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return parsed;
}

export default registerAs('monitoring', () => ({
  intervalSeconds: positiveInteger(
    'MONITORING_INTERVAL_SECONDS',
    process.env.MONITORING_INTERVAL_SECONDS,
    10,
  ),
  retentionDays: positiveInteger(
    'METRIC_RETENTION_DAYS',
    process.env.METRIC_RETENTION_DAYS,
    30,
  ),
}));
