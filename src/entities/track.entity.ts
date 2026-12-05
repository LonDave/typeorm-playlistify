import { Column, CreateDateColumn, DeleteDateColumn, Entity, Index, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn, VirtualColumn } from "typeorm";
import { User } from "./user.entity.js";
import { Genre } from "./genre.entity.js";
import { Rating } from "./rating.entity.js";

@Index("IDX_track_release_year_title", ["releaseYear", "title"])
@Entity()
export class Track {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column()
    artist: string;

    @Column()
    releaseYear: number;

    @Column()
    durationSeconds: number;

    @Column({ type: "varchar", nullable: true })
    album: string | null

    @CreateDateColumn()
    createdAt: Date;

    @DeleteDateColumn({ type: "date", nullable: true })
    deletedAt: Date | null;

    /*
        type: "real",                           //-> indica il tipo del risultato
        query: (alias) => `                     //-> effettua una query con "alias"
        SELECT AVG(r."score")                   //-> calcola la media dei voti
        FROM "rating" r                         //-> prende i valori dalla tabella rating chiamandola r
        JOIN "user" u ON u."id" = r.userId"     //-> collega ogni rating all'user
        WHERE r."trackId" = ${alias}."id"       //-> tiene solo i voti della track che si legge dall'alias
        AND u."deletedAt" IS NULL               //-> esclude i voti cancellati e se una track non ha voti può tornare null
        `
    */
    @VirtualColumn({
        type: "real",
        query: (alias) => `                     
        SELECT AVG(r."score")                   
        FROM "rating" r                         
        JOIN "user" u ON u."id" = r."userId"     
        WHERE r."trackId" = ${alias}."id"      
        AND u."deletedAt" IS NULL               
        `
    })
    averageScore: number | null;

    @ManyToMany(() => User, (user) => user.playlist)
    inPlayListsOf: User[];

    @ManyToMany(() => Genre, (genres) => genres.tracks)
    @JoinTable({
        name: "tracks_genres_genre",
        joinColumn: {
            name: "trackId",
            referencedColumnName: "id"
        },
        inverseJoinColumn: {
            name: "genreId",
            referencedColumnName: "id"
        }
    })
    genres: Genre[];

    @OneToMany(() => Rating, rating => rating.tracks)
    rating: Rating[];
}