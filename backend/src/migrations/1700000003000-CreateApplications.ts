import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateApplications1700000003000 implements MigrationInterface {
  name = 'CreateApplications1700000003000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."applications_status_enum" AS ENUM('RUNNING','STOPPED','DEPLOYING','ERROR')`,
    );
    await queryRunner.query(
      `CREATE TABLE "applications" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "version" character varying NOT NULL, "status" "public"."applications_status_enum" NOT NULL DEFAULT 'STOPPED', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "serverId" integer NOT NULL, "environmentId" integer NOT NULL, CONSTRAINT "PK_applications_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_applications_server_status" ON "applications" ("serverId", "status")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_applications_environment_status" ON "applications" ("environmentId", "status")`,
    );
    await queryRunner.query(
      `ALTER TABLE "applications" ADD CONSTRAINT "FK_applications_server" FOREIGN KEY ("serverId") REFERENCES "servers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "applications" ADD CONSTRAINT "FK_applications_environment" FOREIGN KEY ("environmentId") REFERENCES "environments"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "applications" DROP CONSTRAINT "FK_applications_environment"`,
    );
    await queryRunner.query(
      `ALTER TABLE "applications" DROP CONSTRAINT "FK_applications_server"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_applications_environment_status"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_applications_server_status"`,
    );
    await queryRunner.query(`DROP TABLE "applications"`);
    await queryRunner.query(`DROP TYPE "public"."applications_status_enum"`);
  }
}
