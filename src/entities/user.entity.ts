import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Track } from "./track.entity.js";
import { Rating } from "./rating.entity.js";

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    username: string;

    @Column({ type: "varchar", nullable: true })
    firstName: string | null;

    @Column({ type: "varchar", nullable: true })
    lastName: string | null;

    @Column()
    email: string;

    @Column({ type: "varchar", nullable: true })
    bio: string | null;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @DeleteDateColumn({ type: "date", nullable: true })
    deletedAt: Date | null;

    @ManyToMany(() => Track, (track) => track.inPlayListsOf)
    @JoinTable({
        name: "user_playlist_track",
        joinColumn: {
            name: "userId",
            referencedColumnName: "id"
        },
        inverseJoinColumn: {
            name: "trackId",
            referencedColumnName: "id"
        }
    })
    playlist: Track[];

    @OneToMany(() => Rating, rating => rating.user)
    ratings: Rating[];
}