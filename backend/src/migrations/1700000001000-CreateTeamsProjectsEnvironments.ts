import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTeamsProjectsEnvironments1700000001000
  implements MigrationInterface
{
  name = 'CreateTeamsProjectsEnvironments1700000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "teams" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, CONSTRAINT "UQ_teams_name" UNIQUE ("name"), CONSTRAINT "PK_teams_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "projects" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "description" text NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "teamId" integer NOT NULL, CONSTRAINT "PK_projects_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."environment_type_enum" AS ENUM('DEVELOPMENT', 'STAGING', 'PRODUCTION')`,
    );
    await queryRunner.query(
      `CREATE TABLE "environments" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "type" "public"."environment_type_enum" NOT NULL, "projectId" integer NOT NULL, CONSTRAINT "PK_environments_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "teamId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_team" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" ADD CONSTRAINT "FK_projects_team" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "environments" ADD CONSTRAINT "FK_environments_project" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "environments" DROP CONSTRAINT "FK_environments_project"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT "FK_projects_team"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_users_team"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "teamId"`);
    await queryRunner.query(`DROP TABLE "environments"`);
    await queryRunner.query(`DROP TYPE "public"."environment_type_enum"`);
    await queryRunner.query(`DROP TABLE "projects"`);
    await queryRunner.query(`DROP TABLE "teams"`);
  }
}
