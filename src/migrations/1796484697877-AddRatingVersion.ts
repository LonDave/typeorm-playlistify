import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRatingVersion1796484697877 implements MigrationInterface {
    name = 'AddRatingVersion1796484697877'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_rating_track"`);
        await queryRunner.query(`CREATE TABLE "temporary_rating" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "score" integer NOT NULL, "reviewText" text, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "trackId" integer NOT NULL, "version" integer NOT NULL, CONSTRAINT "UQ_rating_user_tracks" UNIQUE ("userId", "trackId"), CONSTRAINT "CHK_rating_score" CHECK ((typeof(score) = 'integer' AND score >=1 AND score <=5)), CONSTRAINT "FK_177a27589cec38fc1f586e5b33f" FOREIGN KEY ("trackId") REFERENCES "track" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION, CONSTRAINT "FK_a6c53dfc89ba3188b389ef29a62" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION)`);
        await queryRunner.query(`INSERT INTO "temporary_rating"("id", "score", "reviewText", "createdAt", "updatedAt", "userId", "trackId") SELECT "id", "score", "reviewText", "createdAt", "updatedAt", "userId", "trackId" FROM "rating"`);
        await queryRunner.query(`DROP TABLE "rating"`);
        await queryRunner.query(`ALTER TABLE "temporary_rating" RENAME TO "rating"`);
        await queryRunner.query(`CREATE INDEX "IDX_rating_track" ON "rating" ("trackId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_rating_track"`);
        await queryRunner.query(`ALTER TABLE "rating" RENAME TO "temporary_rating"`);
        await queryRunner.query(`CREATE TABLE "rating" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "score" integer NOT NULL, "reviewText" text, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "trackId" integer NOT NULL, CONSTRAINT "UQ_rating_user_tracks" UNIQUE ("userId", "trackId"), CONSTRAINT "CHK_rating_score" CHECK ((typeof(score) = 'integer' AND score >=1 AND score <=5)), CONSTRAINT "FK_177a27589cec38fc1f586e5b33f" FOREIGN KEY ("trackId") REFERENCES "track" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION, CONSTRAINT "FK_a6c53dfc89ba3188b389ef29a62" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION)`);
        await queryRunner.query(`INSERT INTO "rating"("id", "score", "reviewText", "createdAt", "updatedAt", "userId", "trackId") SELECT "id", "score", "reviewText", "createdAt", "updatedAt", "userId", "trackId" FROM "temporary_rating"`);
        await queryRunner.query(`DROP TABLE "temporary_rating"`);
        await queryRunner.query(`CREATE INDEX "IDX_rating_track" ON "rating" ("trackId") `);
    }

}
