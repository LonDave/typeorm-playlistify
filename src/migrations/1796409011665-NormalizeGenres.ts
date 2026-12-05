import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class NormalizeGenres1796409011665 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {

        // creazione tabella genre
        await queryRunner.query(`CREATE TABLE "genre"(
            "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, 
            "name" varchar NOT NULL, 
            CONSTRAINT "UQ_genre_name" UNIQUE ("name")
        )`);

        // creazione tabella pivot 
        await queryRunner.query(`CREATE TABLE "tracks_genres_genre" (
            "trackId" integer NOT NULL, 
            "genreId" integer NOT NULL, 
            CONSTRAINT "FK_tracks_genres_genre_trackId" FOREIGN KEY("trackId") REFERENCES "track" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
            CONSTRAINT "FK_tracks_genres_genre_genreId" FOREIGN KEY("genreId") REFERENCES "genre" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
            PRIMARY KEY ("trackId", "genreId")
        )`);

        // creazione degli indici
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_trackId" ON "tracks_genres_genre" ("trackId")`);
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_genreId" ON "tracks_genres_genre" ("genreId")`);

        // inserisce nella tebella genre i generi distinti presenti nella tabella track, siccome inizialmente erano presenti li come stringhe
        await queryRunner.query(`INSERT INTO "genre" ("name") SELECT DISTINCT "genre" FROM "track"`);

        // inserisce nella tabella pivot l'id di track e genre prendendoli dalle tabelle track e genre dove il nome del genre su g è uguale al genre presente su t
        await queryRunner.query(`
            INSERT INTO "tracks_genres_genre" ("trackId", "genreId")
            SELECT t."id", g."id"
            FROM "track" t
            JOIN "genre" g ON g."name" = t."genre"
        `);

        // elimina la vecchia colonna
        await queryRunner.dropColumn("track", "genre")
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        
        await queryRunner.addColumn(
            "track",
            new TableColumn({
                name: "genre",
                type: "varchar",
                isNullable: true
            })
        );

        await queryRunner.query(`
            UPDATE "track"
            SET "genre" = COALESCE((
                SELECT GROUP_CONCAT(g."name", ', ')
                FROM "tracks_genres_genre" tg
                JOIN "genre" g ON g."id" = tg."genreId"
                WHERE tg."trackId" = "track"."id"
            ),'')
        `);

        // cambia il nome della colonna da track a genre
        await queryRunner.changeColumn(
            "track",
            "genre",
            new TableColumn({
                name: "genre",
                type: "varchar",
                isNullable: false
            })
        );


        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_genreId"`);
        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_trackId"`);
        await queryRunner.query(`DROP TABLE "tracks_genres_genre"`);
        await queryRunner.query(`DROP TABLE "genre"`);
    }

}
