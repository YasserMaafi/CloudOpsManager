import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsString,
  Length,
  Max,
  Min,
  IsPositive,
  IsOptional,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { AlertMetricType } from '../alert-metric-type.enum.js';
import { AlertSeverity } from '../alert-severity.enum.js';

export class CreateAlertRuleDto {
  @IsString()
  @Length(2, 120)
  name: string;

  @IsEnum(AlertMetricType)
  metricType: AlertMetricType;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  threshold: number;

  @IsEnum(AlertSeverity)
  severity: AlertSeverity;

  @Transform(({ value }) => (value === undefined ? undefined : Number(value)))
  @IsInt()
  @IsPositive()
  serverId: number;

  @IsOptional()
  @IsBoolean()
  enabled = true;
}
