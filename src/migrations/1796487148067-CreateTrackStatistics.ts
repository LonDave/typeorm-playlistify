import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTrackStatistics1796487148067 implements MigrationInterface {
    name = 'CreateTrackStatistics1796487148067'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE VIEW "track_statistics" AS 
        SELECT
        t."id" AS "trackId",
        t."title" AS "title",
        t."releaseYear" AS "releaseYear",
        COALESCE(rs."ratingCount", 0) AS "ratingCount",
        rs."averageScore" AS "averageScore",
        COALESCE(ps."playlistCount", 0) AS "playlistCount" 
        FROM "track" t

        LEFT JOIN (
            SELECT r."trackId",
            COUNT (*) AS "ratingCount", 
            AVG(r."score") AS "averageScore"
            FROM "rating" r
            JOIN "user" u ON u."id" = r."userId"
            WHERE u."deletedAt" IS NULL
            GROUP BY r."trackId"
        ) rs ON rs."trackId" = t."id"

        LEFT JOIN (
            SELECT upt."trackId",
            COUNT (*) AS "playlistCount"
            FROM "user_playlist_track" upt
            JOIN "user" u ON u."id" = upt."userId"
            WHERE u."deletedAt" IS NULL
            GROUP BY upt."trackId"
        ) ps ON ps."trackId" = t."id"
        
        WHERE t."deletedAt" IS NULL
    `);
        await queryRunner.query(`INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (NULL, NULL, NULL, ?, ?, ?)`, ["VIEW","track_statistics","SELECT\n        t.\"id\" AS \"trackId\",\n        t.\"title\" AS \"title\",\n        t.\"releaseYear\" AS \"releaseYear\",\n        COALESCE(rs.\"ratingCount\", 0) AS \"ratingCount\",\n        rs.\"averageScore\" AS \"averageScore\",\n        COALESCE(ps.\"playlistCount\", 0) AS \"playlistCount\" \n        FROM \"track\" t\n\n        LEFT JOIN (\n            SELECT r.\"trackId\",\n            COUNT (*) AS \"ratingCount\", \n            AVG(r.\"score\") AS \"averageScore\"\n            FROM \"rating\" r\n            JOIN \"user\" u ON u.\"id\" = r.\"userId\"\n            WHERE u.\"deletedAt\" IS NULL\n            GROUP BY r.\"trackId\"\n        ) rs ON rs.\"trackId\" = t.\"id\"\n\n        LEFT JOIN (\n            SELECT upt.\"trackId\",\n            COUNT (*) AS \"playlistCount\"\n            FROM \"user_playlist_track\" upt\n            JOIN \"user\" u ON u.\"id\" = upt.\"userId\"\n            WHERE u.\"deletedAt\" IS NULL\n            GROUP BY upt.\"trackId\"\n        ) ps ON ps.\"trackId\" = t.\"id\"\n        \n        WHERE t.\"deletedAt\" IS NULL"]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM "typeorm_metadata" WHERE "type" = ? AND "name" = ?`, ["VIEW","track_statistics"]);
        await queryRunner.query(`DROP VIEW "track_statistics"`);
    }

}
