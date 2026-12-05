import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRatings1796478677221 implements MigrationInterface {
    name = 'AddRatings1796478677221'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_genreId"`);
        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_trackId"`);
        await queryRunner.query(`CREATE TABLE "temporary_tracks_genres_genre" ("trackId" integer NOT NULL, "genreId" integer NOT NULL, PRIMARY KEY ("trackId", "genreId"))`);
        await queryRunner.query(`INSERT INTO "temporary_tracks_genres_genre"("trackId", "genreId") SELECT "trackId", "genreId" FROM "tracks_genres_genre"`);
        await queryRunner.query(`DROP TABLE "tracks_genres_genre"`);
        await queryRunner.query(`ALTER TABLE "temporary_tracks_genres_genre" RENAME TO "tracks_genres_genre"`);
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_genreId" ON "tracks_genres_genre" ("genreId") `);
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_trackId" ON "tracks_genres_genre" ("trackId") `);
        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_genreId"`);
        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_trackId"`);
        await queryRunner.query(`CREATE TABLE "rating" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "score" integer NOT NULL, "reviewText" text, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "trackId" integer NOT NULL, CONSTRAINT "UQ_rating_user_tracks" UNIQUE ("userId", "trackId"), CONSTRAINT "CHK_rating_score" CHECK (typeof(score) = 'integer' AND score >=1 AND score <=5))`);
        await queryRunner.query(`CREATE INDEX "IDX_2ab567fc64f3e73939fd806ece" ON "tracks_genres_genre" ("trackId") `);
        await queryRunner.query(`CREATE INDEX "IDX_0c3ba22e8de6596fb00f8799c6" ON "tracks_genres_genre" ("genreId") `);
        await queryRunner.query(`CREATE TABLE "temporary_rating" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "score" integer NOT NULL, "reviewText" text, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "trackId" integer NOT NULL, CONSTRAINT "UQ_rating_user_tracks" UNIQUE ("userId", "trackId"), CONSTRAINT "CHK_rating_score" CHECK (typeof(score) = 'integer' AND score >=1 AND score <=5), CONSTRAINT "FK_a6c53dfc89ba3188b389ef29a62" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION, CONSTRAINT "FK_177a27589cec38fc1f586e5b33f" FOREIGN KEY ("trackId") REFERENCES "track" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION)`);
        await queryRunner.query(`INSERT INTO "temporary_rating"("id", "score", "reviewText", "createdAt", "updatedAt", "userId", "trackId") SELECT "id", "score", "reviewText", "createdAt", "updatedAt", "userId", "trackId" FROM "rating"`);
        await queryRunner.query(`DROP TABLE "rating"`);
        await queryRunner.query(`ALTER TABLE "temporary_rating" RENAME TO "rating"`);
        await queryRunner.query(`DROP INDEX "IDX_2ab567fc64f3e73939fd806ece"`);
        await queryRunner.query(`DROP INDEX "IDX_0c3ba22e8de6596fb00f8799c6"`);
        await queryRunner.query(`CREATE TABLE "temporary_tracks_genres_genre" ("trackId" integer NOT NULL, "genreId" integer NOT NULL, CONSTRAINT "FK_2ab567fc64f3e73939fd806ece0" FOREIGN KEY ("trackId") REFERENCES "track" ("id") ON DELETE CASCADE ON UPDATE CASCADE, CONSTRAINT "FK_0c3ba22e8de6596fb00f8799c65" FOREIGN KEY ("genreId") REFERENCES "genre" ("id") ON DELETE CASCADE ON UPDATE CASCADE, PRIMARY KEY ("trackId", "genreId"))`);
        await queryRunner.query(`INSERT INTO "temporary_tracks_genres_genre"("trackId", "genreId") SELECT "trackId", "genreId" FROM "tracks_genres_genre"`);
        await queryRunner.query(`DROP TABLE "tracks_genres_genre"`);
        await queryRunner.query(`ALTER TABLE "temporary_tracks_genres_genre" RENAME TO "tracks_genres_genre"`);
        await queryRunner.query(`CREATE INDEX "IDX_2ab567fc64f3e73939fd806ece" ON "tracks_genres_genre" ("trackId") `);
        await queryRunner.query(`CREATE INDEX "IDX_0c3ba22e8de6596fb00f8799c6" ON "tracks_genres_genre" ("genreId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_0c3ba22e8de6596fb00f8799c6"`);
        await queryRunner.query(`DROP INDEX "IDX_2ab567fc64f3e73939fd806ece"`);
        await queryRunner.query(`ALTER TABLE "tracks_genres_genre" RENAME TO "temporary_tracks_genres_genre"`);
        await queryRunner.query(`CREATE TABLE "tracks_genres_genre" ("trackId" integer NOT NULL, "genreId" integer NOT NULL, PRIMARY KEY ("trackId", "genreId"))`);
        await queryRunner.query(`INSERT INTO "tracks_genres_genre"("trackId", "genreId") SELECT "trackId", "genreId" FROM "temporary_tracks_genres_genre"`);
        await queryRunner.query(`DROP TABLE "temporary_tracks_genres_genre"`);
        await queryRunner.query(`CREATE INDEX "IDX_0c3ba22e8de6596fb00f8799c6" ON "tracks_genres_genre" ("genreId") `);
        await queryRunner.query(`CREATE INDEX "IDX_2ab567fc64f3e73939fd806ece" ON "tracks_genres_genre" ("trackId") `);
        await queryRunner.query(`ALTER TABLE "rating" RENAME TO "temporary_rating"`);
        await queryRunner.query(`CREATE TABLE "rating" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "score" integer NOT NULL, "reviewText" text, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), "userId" integer NOT NULL, "trackId" integer NOT NULL, CONSTRAINT "UQ_rating_user_tracks" UNIQUE ("userId", "trackId"), CONSTRAINT "CHK_rating_score" CHECK (typeof(score) = 'integer' AND score >=1 AND score <=5))`);
        await queryRunner.query(`INSERT INTO "rating"("id", "score", "reviewText", "createdAt", "updatedAt", "userId", "trackId") SELECT "id", "score", "reviewText", "createdAt", "updatedAt", "userId", "trackId" FROM "temporary_rating"`);
        await queryRunner.query(`DROP TABLE "temporary_rating"`);
        await queryRunner.query(`DROP INDEX "IDX_0c3ba22e8de6596fb00f8799c6"`);
        await queryRunner.query(`DROP INDEX "IDX_2ab567fc64f3e73939fd806ece"`);
        await queryRunner.query(`DROP TABLE "rating"`);
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_trackId" ON "tracks_genres_genre" ("trackId") `);
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_genreId" ON "tracks_genres_genre" ("genreId") `);
        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_trackId"`);
        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_genreId"`);
        await queryRunner.query(`ALTER TABLE "tracks_genres_genre" RENAME TO "temporary_tracks_genres_genre"`);
        await queryRunner.query(`CREATE TABLE "tracks_genres_genre" ("trackId" integer NOT NULL, "genreId" integer NOT NULL, CONSTRAINT "FK_tracks_genres_genre_genreId" FOREIGN KEY ("genreId") REFERENCES "genre" ("id") ON DELETE CASCADE ON UPDATE CASCADE, CONSTRAINT "FK_tracks_genres_genre_trackId" FOREIGN KEY ("trackId") REFERENCES "track" ("id") ON DELETE CASCADE ON UPDATE CASCADE, PRIMARY KEY ("trackId", "genreId"))`);
        await queryRunner.query(`INSERT INTO "tracks_genres_genre"("trackId", "genreId") SELECT "trackId", "genreId" FROM "temporary_tracks_genres_genre"`);
        await queryRunner.query(`DROP TABLE "temporary_tracks_genres_genre"`);
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_trackId" ON "tracks_genres_genre" ("trackId") `);
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_genreId" ON "tracks_genres_genre" ("genreId") `);
    }

}
