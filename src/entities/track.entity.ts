import { Column, CreateDateColumn, DeleteDateColumn, Entity, Index, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn } from "typeorm";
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