import { IsIn, IsOptional } from 'class-validator';

export const DASHBOARD_MONITORING_RANGES = ['1h', '6h', '24h', '7d'] as const;
export type DashboardMonitoringRange =
  (typeof DASHBOARD_MONITORING_RANGES)[number];

export class MonitoringRangeDto {
  @IsOptional()
  @IsIn(DASHBOARD_MONITORING_RANGES)
  range: DashboardMonitoringRange = '24h';
}
