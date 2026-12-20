import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMetrics1700000004000 implements MigrationInterface {
  name = 'CreateMetrics1700000004000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "metrics" ("id" SERIAL NOT NULL, "cpuUsage" numeric(5,2) NOT NULL, "ramUsage" numeric(5,2) NOT NULL, "isUp" boolean NOT NULL, "timestamp" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, "serverId" integer NOT NULL, CONSTRAINT "PK_metrics_id" PRIMARY KEY ("id"), CONSTRAINT "CHK_metrics_cpu_range" CHECK ("cpuUsage" >= 0 AND "cpuUsage" <= 100), CONSTRAINT "CHK_metrics_ram_range" CHECK ("ramUsage" >= 0 AND "ramUsage" <= 100))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_metrics_server_timestamp" ON "metrics" ("serverId", "timestamp" DESC)`,
    );
    await queryRunner.query(
      `ALTER TABLE "metrics" ADD CONSTRAINT "FK_metrics_server" FOREIGN KEY ("serverId") REFERENCES "servers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "metrics" DROP CONSTRAINT "FK_metrics_server"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_metrics_server_timestamp"`,
    );
    await queryRunner.query(`DROP TABLE "metrics"`);
  }
}
