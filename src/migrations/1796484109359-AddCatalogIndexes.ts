import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCatalogIndexes1796484109359 implements MigrationInterface {
    name = 'AddCatalogIndexes1796484109359'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "temporary_user" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "username" varchar NOT NULL, "email" varchar NOT NULL, "bio" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "isActive" boolean NOT NULL DEFAULT (1), "firstName" varchar, "lastName" varchar, "deletedAt" date, CONSTRAINT "UQ_78a916df40e02a9deb1c4b75edb" UNIQUE ("username"))`);
        await queryRunner.query(`INSERT INTO "temporary_user"("id", "username", "email", "bio", "createdAt", "isActive", "firstName", "lastName") SELECT "id", "username", "email", "bio", "createdAt", "isActive", "firstName", "lastName" FROM "user"`);
        await queryRunner.query(`DROP TABLE "user"`);
        await queryRunner.query(`ALTER TABLE "temporary_user" RENAME TO "user"`);
        await queryRunner.query(`CREATE TABLE "temporary_track" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "title" varchar NOT NULL, "artist" varchar NOT NULL, "releaseYear" integer NOT NULL, "durationSeconds" integer NOT NULL, "album" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "deletedAt" date)`);
        await queryRunner.query(`INSERT INTO "temporary_track"("id", "title", "artist", "releaseYear", "durationSeconds", "album", "createdAt") SELECT "id", "title", "artist", "releaseYear", "durationSeconds", "album", "createdAt" FROM "track"`);
        await queryRunner.query(`DROP TABLE "track"`);
        await queryRunner.query(`ALTER TABLE "temporary_track" RENAME TO "track"`);
        await queryRunner.query(`CREATE INDEX "IDX_rating_track" ON "rating" ("trackId") `);
        await queryRunner.query(`CREATE INDEX "IDX_track_release_year_title" ON "track" ("releaseYear", "title") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_track_release_year_title"`);
        await queryRunner.query(`DROP INDEX "IDX_rating_track"`);
        await queryRunner.query(`ALTER TABLE "track" RENAME TO "temporary_track"`);
        await queryRunner.query(`CREATE TABLE "track" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "title" varchar NOT NULL, "artist" varchar NOT NULL, "releaseYear" integer NOT NULL, "durationSeconds" integer NOT NULL, "album" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')))`);
        await queryRunner.query(`INSERT INTO "track"("id", "title", "artist", "releaseYear", "durationSeconds", "album", "createdAt") SELECT "id", "title", "artist", "releaseYear", "durationSeconds", "album", "createdAt" FROM "temporary_track"`);
        await queryRunner.query(`DROP TABLE "temporary_track"`);
        await queryRunner.query(`ALTER TABLE "user" RENAME TO "temporary_user"`);
        await queryRunner.query(`CREATE TABLE "user" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "username" varchar NOT NULL, "email" varchar NOT NULL, "bio" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "isActive" boolean NOT NULL DEFAULT (1), "firstName" varchar, "lastName" varchar, CONSTRAINT "UQ_78a916df40e02a9deb1c4b75edb" UNIQUE ("username"))`);
        await queryRunner.query(`INSERT INTO "user"("id", "username", "email", "bio", "createdAt", "isActive", "firstName", "lastName") SELECT "id", "username", "email", "bio", "createdAt", "isActive", "firstName", "lastName" FROM "temporary_user"`);
        await queryRunner.query(`DROP TABLE "temporary_user"`);
    }

}
