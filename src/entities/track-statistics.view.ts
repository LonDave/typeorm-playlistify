import { ViewColumn, ViewEntity } from "typeorm";

/*
    COALESCE restituisce il primo valore NOT NULL;
    I valori "AS ..." devono combaciare ai nomi delle @ViewColumn
    "LEFT JOIN" tutte le righe della tabella di sinistra e solo le righe corrispondenti della tabella di destra,
    ove non presenti a destra inserisce "NULL" 
*/

@ViewEntity({
    name: "track_statistics",
    expression: `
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
    `
})

export class TrackStatistics {
    @ViewColumn() trackId: number;
    @ViewColumn() title: string;
    @ViewColumn() releaseYear: number;
    @ViewColumn() ratingCount: number;
    @ViewColumn() averageScore: number | null;
    @ViewColumn() playlistCount: number;
}