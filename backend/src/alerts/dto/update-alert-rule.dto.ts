import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsPositive,
  IsString,
  Length,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { AlertMetricType } from '../alert-metric-type.enum.js';
import { AlertSeverity } from '../alert-severity.enum.js';

export class UpdateAlertRuleDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Length(2, 120)
  name?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(AlertMetricType)
  metricType?: AlertMetricType;

  @ValidateIf((_object, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  threshold?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(AlertSeverity)
  severity?: AlertSeverity;

  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) => (value === undefined ? undefined : Number(value)))
  @IsInt()
  @IsPositive()
  serverId?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  enabled?: boolean;
}
