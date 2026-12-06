// ! POPOLAMENTO DI PROVA INIZIALE
// import { AppDataSource } from "../config/typeorm.conf.js";
// import { User } from "../entities/user.entity.js";
// import { Track } from "../entities/track.entity.js";

// async function PopolaDatabase() {
//     await AppDataSource.initialize();

//     try {
//         await AppDataSource.transaction(async manager => {
//             const user = manager.getRepository(User);
//             const track = manager.getRepository(Track);

//             const musicaUno = await track.save(track.create({
//                 title: "musicaUno",
//                 artist: "artistaUno",
//                 durationSeconds: 180,
//                 genre: "Synthwave",
//                 releaseYear: 2024
//             }));

//             const musicaDue = await track.save(track.create({
//                 title: "musicaDue",
//                 artist: "artistaDue",
//                 durationSeconds: 180,
//                 genre: "Jazz",
//                 releaseYear: 2026
//             }));

//             await user.save(user.create({
//                 username: "utenteUno",
//                 email: "utenteUno@utente.com",
//                 playlist: [musicaUno, musicaDue]
//             }));

//             await user.save(user.create({
//                 username: "utenteDue",
//                 email: "utenteDue@utente.com",
//                 bio: "bioUtente",
//                 playlist: [musicaDue]
//             }));
//         })
//     } finally {
//         await AppDataSource.destroy();
//     }
// }

// PopolaDatabase().catch(err => {
//     console.log(err);
//     process.exitCode = 1;
// })