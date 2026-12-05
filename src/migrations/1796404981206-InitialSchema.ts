import type { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1796404981206 implements MigrationInterface {
    name = 'InitialSchema1796404981206'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "track" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "title" varchar NOT NULL, "artist" varchar NOT NULL, "releaseYear" integer NOT NULL, "durationSeconds" integer NOT NULL, "genre" varchar NOT NULL, "album" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')))`);
        await queryRunner.query(`CREATE TABLE "user" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "username" varchar NOT NULL, "email" varchar NOT NULL, "bio" varchar, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "UQ_78a916df40e02a9deb1c4b75edb" UNIQUE ("username"))`);
        await queryRunner.query(`CREATE TABLE "user_playlist_track" ("userId" integer NOT NULL, "trackId" integer NOT NULL, PRIMARY KEY ("userId", "trackId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_c06ee95416dc2508d894029abf" ON "user_playlist_track" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_d4ead82186333c95ac00a35e55" ON "user_playlist_track" ("trackId") `);
        await queryRunner.query(`DROP INDEX "IDX_c06ee95416dc2508d894029abf"`);
        await queryRunner.query(`DROP INDEX "IDX_d4ead82186333c95ac00a35e55"`);
        await queryRunner.query(`CREATE TABLE "temporary_user_playlist_track" ("userId" integer NOT NULL, "trackId" integer NOT NULL, CONSTRAINT "FK_c06ee95416dc2508d894029abf9" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE, CONSTRAINT "FK_d4ead82186333c95ac00a35e557" FOREIGN KEY ("trackId") REFERENCES "track" ("id") ON DELETE CASCADE ON UPDATE CASCADE, PRIMARY KEY ("userId", "trackId"))`);
        await queryRunner.query(`INSERT INTO "temporary_user_playlist_track"("userId", "trackId") SELECT "userId", "trackId" FROM "user_playlist_track"`);
        await queryRunner.query(`DROP TABLE "user_playlist_track"`);
        await queryRunner.query(`ALTER TABLE "temporary_user_playlist_track" RENAME TO "user_playlist_track"`);
        await queryRunner.query(`CREATE INDEX "IDX_c06ee95416dc2508d894029abf" ON "user_playlist_track" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_d4ead82186333c95ac00a35e55" ON "user_playlist_track" ("trackId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_d4ead82186333c95ac00a35e55"`);
        await queryRunner.query(`DROP INDEX "IDX_c06ee95416dc2508d894029abf"`);
        await queryRunner.query(`ALTER TABLE "user_playlist_track" RENAME TO "temporary_user_playlist_track"`);
        await queryRunner.query(`CREATE TABLE "user_playlist_track" ("userId" integer NOT NULL, "trackId" integer NOT NULL, PRIMARY KEY ("userId", "trackId"))`);
        await queryRunner.query(`INSERT INTO "user_playlist_track"("userId", "trackId") SELECT "userId", "trackId" FROM "temporary_user_playlist_track"`);
        await queryRunner.query(`DROP TABLE "temporary_user_playlist_track"`);
        await queryRunner.query(`CREATE INDEX "IDX_d4ead82186333c95ac00a35e55" ON "user_playlist_track" ("trackId") `);
        await queryRunner.query(`CREATE INDEX "IDX_c06ee95416dc2508d894029abf" ON "user_playlist_track" ("userId") `);
        await queryRunner.query(`DROP INDEX "IDX_d4ead82186333c95ac00a35e55"`);
        await queryRunner.query(`DROP INDEX "IDX_c06ee95416dc2508d894029abf"`);
        await queryRunner.query(`DROP TABLE "user_playlist_track"`);
        await queryRunner.query(`DROP TABLE "user"`);
        await queryRunner.query(`DROP TABLE "track"`);
    }

}
