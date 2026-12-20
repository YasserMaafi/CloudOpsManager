import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAlerts1700000005000 implements MigrationInterface {
  name = 'CreateAlerts1700000005000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."alert_rules_metricType_enum" AS ENUM('CPU','RAM')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."alert_rules_severity_enum" AS ENUM('LOW','MEDIUM','HIGH','CRITICAL')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."alerts_severity_enum" AS ENUM('LOW','MEDIUM','HIGH','CRITICAL')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."alerts_status_enum" AS ENUM('ACTIVE','ACKNOWLEDGED','RESOLVED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "alert_rules" ("id" SERIAL NOT NULL, "name" character varying(120) NOT NULL, "metricType" "public"."alert_rules_metricType_enum" NOT NULL, "threshold" numeric(5,2) NOT NULL, "severity" "public"."alert_rules_severity_enum" NOT NULL, "enabled" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "serverId" integer NOT NULL, CONSTRAINT "PK_alert_rules_id" PRIMARY KEY ("id"), CONSTRAINT "CHK_alert_rules_threshold_range" CHECK ("threshold" >= 0 AND "threshold" <= 100))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_alert_rules_server_enabled" ON "alert_rules" ("serverId", "enabled")`,
    );
    await queryRunner.query(
      `ALTER TABLE "alert_rules" ADD CONSTRAINT "FK_alert_rules_server" FOREIGN KEY ("serverId") REFERENCES "servers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `CREATE TABLE "alerts" ("id" SERIAL NOT NULL, "message" text NOT NULL, "alertRuleName" character varying(120) NOT NULL, "severity" "public"."alerts_severity_enum" NOT NULL, "status" "public"."alerts_status_enum" NOT NULL DEFAULT 'ACTIVE', "triggeredValue" numeric(5,2) NOT NULL, "threshold" numeric(5,2) NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, "acknowledgedAt" TIMESTAMPTZ, "resolvedAt" TIMESTAMPTZ, "serverId" integer NOT NULL, "alertRuleId" integer, "metricId" integer, CONSTRAINT "PK_alerts_id" PRIMARY KEY ("id"), CONSTRAINT "CHK_alerts_triggered_range" CHECK ("triggeredValue" >= 0 AND "triggeredValue" <= 100), CONSTRAINT "CHK_alerts_threshold_range" CHECK ("threshold" >= 0 AND "threshold" <= 100))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_alerts_server_created" ON "alerts" ("serverId", "createdAt" DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_alerts_status_created" ON "alerts" ("status", "createdAt" DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_alerts_rule" ON "alerts" ("alertRuleId")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_alerts_metric" ON "alerts" ("metricId")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_alerts_open_rule_server" ON "alerts" ("serverId", "alertRuleId") WHERE "alertRuleId" IS NOT NULL AND "status" IN ('ACTIVE', 'ACKNOWLEDGED')`,
    );
    await queryRunner.query(
      `ALTER TABLE "alerts" ADD CONSTRAINT "FK_alerts_server" FOREIGN KEY ("serverId") REFERENCES "servers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "alerts" ADD CONSTRAINT "FK_alerts_rule" FOREIGN KEY ("alertRuleId") REFERENCES "alert_rules"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "alerts" ADD CONSTRAINT "FK_alerts_metric" FOREIGN KEY ("metricId") REFERENCES "metrics"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "alerts" DROP CONSTRAINT "FK_alerts_metric"`,
    );
    await queryRunner.query(
      `ALTER TABLE "alerts" DROP CONSTRAINT "FK_alerts_rule"`,
    );
    await queryRunner.query(
      `ALTER TABLE "alerts" DROP CONSTRAINT "FK_alerts_server"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."UQ_alerts_open_rule_server"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_alerts_metric"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_alerts_rule"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_alerts_status_created"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_alerts_server_created"`);
    await queryRunner.query(`DROP TABLE "alerts"`);
    await queryRunner.query(
      `ALTER TABLE "alert_rules" DROP CONSTRAINT "FK_alert_rules_server"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_alert_rules_server_enabled"`,
    );
    await queryRunner.query(`DROP TABLE "alert_rules"`);
    await queryRunner.query(`DROP TYPE "public"."alerts_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."alerts_severity_enum"`);
    await queryRunner.query(
      `DROP TYPE "public"."alert_rules_severity_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."alert_rules_metricType_enum"`,
    );
  }
}
