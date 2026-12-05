import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from "typeorm";
import { Track } from "./track.entity.js";

@Entity()
export class Genre {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    name: string

    @ManyToMany(() => Track, (tracks) => tracks.genres)
    tracks: Track[]
}