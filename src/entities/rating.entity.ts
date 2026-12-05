import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";
import type { Relation } from "typeorm";
import { User } from "./user.entity.js";
import { Track } from "./track.entity.js";

@Unique("UQ_rating_user_tracks", ["user", "tracks"])
@Check("CHK_rating_score", "typeof(score) = 'integer' AND score >=1 AND score <=5")
@Entity()
export class Rating {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "integer" })
    score: number;

    @Column({ type: "text", nullable: true })
    reviewText: string | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @ManyToOne(() => User, user => user.ratings, {
        nullable: false,
        onDelete: "RESTRICT"
    })
    @JoinColumn({ name: "userId" })
    user: Relation<User>

    @ManyToOne(() => Track, track => track.rating, {
        nullable: false,
        onDelete: "RESTRICT"
    })
    @JoinColumn({ name: "trackId" })
    tracks: Relation<Track>
}