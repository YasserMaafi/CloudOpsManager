import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateServers1700000002000 implements MigrationInterface {
  name = 'CreateServers1700000002000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."servers_provider_enum" AS ENUM('AWS','OVH','AZURE','GOOGLE_CLOUD','DIGITAL_OCEAN','OTHER')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."servers_status_enum" AS ENUM('RUNNING','STOPPED','MAINTENANCE','ERROR')`,
    );
    await queryRunner.query(
      `CREATE TABLE "servers" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "provider" "public"."servers_provider_enum" NOT NULL, "region" character varying NOT NULL, "cpu" integer NOT NULL, "ram" integer NOT NULL, "storage" integer NOT NULL, "ip" character varying NOT NULL, "status" "public"."servers_status_enum" NOT NULL DEFAULT 'RUNNING', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "projectId" integer NOT NULL, CONSTRAINT "UQ_servers_ip" UNIQUE ("ip"), CONSTRAINT "PK_servers_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_servers_project_status" ON "servers" ("projectId", "status")`,
    );
    await queryRunner.query(
      `ALTER TABLE "servers" ADD CONSTRAINT "FK_servers_project" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "servers" DROP CONSTRAINT "FK_servers_project"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_servers_project_status"`);
    await queryRunner.query(`DROP TABLE "servers"`);
    await queryRunner.query(`DROP TYPE "public"."servers_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."servers_provider_enum"`);
  }
}
