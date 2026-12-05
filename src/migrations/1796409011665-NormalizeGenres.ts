import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

/**
 * Step 4 - NormalizeGenres (migrazione scritta a mano con `migration:create`).
 *
 * Prima: ogni track aveva il genere salvato come stringa nella colonna "track"."genre".
 * Dopo:  i generi sono una tabella a sé ("genre") e il legame track <-> genre è
 *        una relazione many-to-many tramite la tabella pivot "tracks_genres_genre".
 *
 * I dati esistenti vengono travasati dalla vecchia colonna alle nuove tabelle,
 * quindi nessuna informazione va persa.
 */
export class NormalizeGenres1796409011665 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {

        // 1. Crea la tabella "genre": un record per ogni genere.
        //    Il vincolo UNIQUE sul nome impedisce di avere due generi con lo stesso nome.
        await queryRunner.query(`CREATE TABLE "genre"(
            "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
            "name" varchar NOT NULL,
            CONSTRAINT "UQ_genre_name" UNIQUE ("name")
        )`);

        // 2. Crea la tabella pivot della relazione many-to-many track <-> genre.
        //    - Ogni riga collega una track a un genere.
        //    - Le FK con ON DELETE CASCADE eliminano automaticamente i collegamenti
        //      quando viene cancellata la track o il genere a cui puntano.
        //    - La PK composta (trackId, genreId) evita di collegare due volte
        //      la stessa track allo stesso genere.
        //    Il nome della tabella e dei vincoli segue la convenzione usata da TypeORM
        //    per @ManyToMany + @JoinTable, così combacia con le entità.
        await queryRunner.query(`CREATE TABLE "tracks_genres_genre" (
            "trackId" integer NOT NULL,
            "genreId" integer NOT NULL,
            CONSTRAINT "FK_tracks_genres_genre_trackId" FOREIGN KEY("trackId") REFERENCES "track" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
            CONSTRAINT "FK_tracks_genres_genre_genreId" FOREIGN KEY("genreId") REFERENCES "genre" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
            PRIMARY KEY ("trackId", "genreId")
        )`);

        // 3. Indici sulle due colonne della pivot, per velocizzare le ricerche
        //    "generi di una track" e "track di un genere".
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_trackId" ON "tracks_genres_genre" ("trackId")`);
        await queryRunner.query(`CREATE INDEX "IDX_tracks_genres_genre_genreId" ON "tracks_genres_genre" ("genreId")`);

        // 4. Migrazione dei dati, parte 1: inserisce nella tabella "genre" i generi
        //    distinti presenti nella tabella "track" (dove erano salvati come stringhe).
        //    DISTINCT evita duplicati, che violerebbero il vincolo UNIQUE.
        await queryRunner.query(`INSERT INTO "genre" ("name") SELECT DISTINCT "genre" FROM "track"`);

        // 5. Migrazione dei dati, parte 2: popola la pivot.
        //    Per ogni track cerca in "genre" il record con lo stesso nome della sua
        //    vecchia stringa "genre" e inserisce la coppia (id track, id genere).
        await queryRunner.query(`
            INSERT INTO "tracks_genres_genre" ("trackId", "genreId")
            SELECT t."id", g."id"
            FROM "track" t
            JOIN "genre" g ON g."name" = t."genre"
        `);

        // 6. Ora che i dati sono stati copiati, la vecchia colonna stringa non serve più.
        //    Su SQLite TypeORM la elimina ricreando la tabella "track" senza quella colonna.
        await queryRunner.dropColumn("track", "genre")
    }

    // Annulla la migrazione: riporta il genere come stringa dentro "track"
    // ed elimina le tabelle create in up(). Le operazioni sono in ordine inverso.
    public async down(queryRunner: QueryRunner): Promise<void> {

        // 1. Ricrea la colonna "genre" su "track".
        //    Viene creata nullable perché le righe esistenti non hanno ancora un valore:
        //    una colonna NOT NULL senza default non potrebbe essere aggiunta.
        await queryRunner.addColumn(
            "track",
            new TableColumn({
                name: "genre",
                type: "varchar",
                isNullable: true
            })
        );

        // 2. Ripopola la colonna partendo dalla pivot.
        //    Per ogni track, la subquery raccoglie i nomi dei suoi generi e li unisce
        //    in un'unica stringa separata da ", " (GROUP_CONCAT), dato che la vecchia
        //    colonna poteva contenere un solo valore.
        //    COALESCE mette '' alle track senza generi, così il passo successivo
        //    (NOT NULL) non fallisce.
        await queryRunner.query(`
            UPDATE "track"
            SET "genre" = COALESCE((
                SELECT GROUP_CONCAT(g."name", ', ')
                FROM "tracks_genres_genre" tg
                JOIN "genre" g ON g."id" = tg."genreId"
                WHERE tg."trackId" = "track"."id"
            ),'')
        `);

        // 3. Ora che ogni riga ha un valore, rende la colonna NOT NULL
        //    come era nello schema originale (stesso nome, cambia solo il vincolo).
        await queryRunner.changeColumn(
            "track",
            "genre",
            new TableColumn({
                name: "genre",
                type: "varchar",
                isNullable: false
            })
        );

        // 4. Elimina indici e tabelle create in up().
        //    La pivot va eliminata prima di "genre" perché ha una FK che punta a essa.
        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_genreId"`);
        await queryRunner.query(`DROP INDEX "IDX_tracks_genres_genre_trackId"`);
        await queryRunner.query(`DROP TABLE "tracks_genres_genre"`);
        await queryRunner.query(`DROP TABLE "genre"`);
    }

}
