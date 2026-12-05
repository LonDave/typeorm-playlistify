# PlayListify — TypeORM & SQLite

**Dominio:** Piattaforma musicale con utenti (`User`), brani (`Track`), playlist (`playlist`), generi musicali (`Genre`), valutazioni (`Rating`) e statistiche.  
**Regola fondamentale:** `synchronize: false` per tutta la durata dell'esercitazione. Non cancellare mai `database.sqlite` tra uno step e l'altro e procedi **uno step alla volta** (modifica entità -> genera/crea migrazione -> verifica `up`/`down` -> esegui migrazione).

---

## Mappa completa degli step (identica al programma del corso)

| Step | Migrazione | Argomento TypeORM |
| --- | --- | --- |
| 0 | — | Setup progetto (`package.json`, `tsconfig.json`, `data-source.ts`, `index.ts`) |
| 1 | `InitialSchema` | Entità `User`, `Track` e relazione `@ManyToMany` (`user_playlist_track`) + Seed iniziale |
| 2 | `AddUserStatus` | Colonna con valore di default (`isActive: boolean`) |
| 3 | `AddUserProfileNames` | Colonne nullable (`firstName`, `lastName`) |
| 4 | `NormalizeGenres` | Normalizzazione da stringa `genre` a entità `Genre` (N:M) con **migrazione manuale** + test `revert` |
| 5 | `AddRatings` | Entità associativa `Rating` con `@Unique`, `@Check` e `onDelete: "RESTRICT"` |
| 6 | `AddSoftDelete` | Cancellazione logica con `@DeleteDateColumn()` su `User` e `Track` |
| 7 | *(nessuna)* | `@RelationId` su `Rating` per leggere `userId` e `trackId` senza join |
| 8 | `AddCatalogIndexes` | `@Index` composto e singolo + verifica con `EXPLAIN QUERY PLAN` |
| 9 | `AddRatingVersion` | `@VersionColumn()` su `Rating` e gestione aggiornamenti concorrenti |
| 10 | *(nessuna)* | `@VirtualColumn` su `Track` per calcolare la media voti |
| 11 | `CreateTrackStatistics` | `@ViewEntity` e `@ViewColumn` per vista dashboard `track_statistics` |

---

## Step 0 — Setup del progetto
Configura il progetto TypeScript + CommonJS con:
* `typeorm`, `better-sqlite3`, `reflect-metadata`
* Script npm per `migration:generate`, `migration:create`, `migration:run`, `migration:show`, `migration:revert` (ricorda `--` prima del percorso della migrazione).
* `src/data-source.ts` con `synchronize: false` e `logging: true`.
* `src/index.ts` che inizializza `AppDataSource`, controlla `await AppDataSource.showMigrations()` e chiude la connessione in `finally`.

---

## Step 1 — Schema iniziale (`InitialSchema`) + Seed
Crea le prime due entità:
* **`User`**: `id` (PK), `username` (unique), `email` (unique), `bio` (`string | null`, nullable), `createdAt` (`@CreateDateColumn()`), e `playlist: Track[]` (`@ManyToMany` lato proprietario con `@JoinTable` di nome `user_playlist_track`, colonne `userId` e `trackId`).
* **`Track`**: `id` (PK), `title`, `artist`, `releaseYear` (number), `durationSeconds` (number), `genre` (stringa semplice, per ora!), `album` (`string | null`, nullable), `createdAt`, `inPlaylistsOf: User[]` (lato inverso `@ManyToMany`).

```typescript
// Scheletro relazione in User
@ManyToMany(() => Track, (track) => track.inPlaylistsOf)
@JoinTable({
  name: "user_playlist_track",
  joinColumn: { name: "userId", referencedColumnName: "id" },
  inverseJoinColumn: { name: "trackId", referencedColumnName: "id" },
})
playlist: Track[];
```

1. Genera ed esegui `InitialSchema`.
2. Crea temporaneamente `src/seed.ts`, inserisci in transazione almeno **2 utenti** e **3 brani** (es. due brani con genere `"Synthwave"` e uno `"Jazz"`), collegandoli alle playlist.
3. Esegui il seed e **cancella `src/seed.ts`** prima dello Step 4.

---

## Step 2 — Stato dell'utente (`AddUserStatus`)
* Aggiungi in `User`: `@Column({ default: true }) isActive: boolean;`
* Genera ed esegui la migrazione `AddUserStatus`.
* Verifica via SQLite che gli utenti preesistenti abbiano `isActive = 1`.

---

## Step 3 — Nome e cognome (`AddUserProfileNames`)
* Aggiungi in `User` `firstName` e `lastName` (`string | null`).
* **Attenzione:** in TypeScript `string | null` richiede esplicitamente `type: "varchar"` nel decoratore `@Column({ type: "varchar", nullable: true })`.
* Genera ed esegui `AddUserProfileNames`.

---

## Step 4 — Normalizzazione dei generi (`NormalizeGenres`)
**Obiettivo:** trasformare `Track.genre` (stringa) in una relazione molti-a-molti `Track` <-> `Genre` senza perdere i generi già presenti nel DB.

1. Crea `src/entities/genre.entity.ts` (`id`, `name` unique, `tracks` `@ManyToMany`).
2. In `Track`, rimuovi `genre: string` e aggiungi `genres: Genre[]` con `@JoinTable({ name: "track_genres_genre", joinColumn: { name: "trackId" }, inverseJoinColumn: { name: "genreId" } })`.
3. Crea una migrazione **vuota** con `npm run migration:create -- src/migrations/NormalizeGenres`.
4. Scrivi manualmente `up()` (crea tabelle `genre` e `track_genres_genre` con indici/FK, copia i generi distinti da `track`, popola la tabella ponte, fai `ALTER TABLE "track" DROP COLUMN "genre"`) e `down()` (ricostruisci la tabella `track` con la colonna `genre` prendendo il primo genere alfabetico o `'Unknown'`, ripristina `sqlite_sequence` ed elimina le nuove tabelle).
5. Esegui `migration:run`, verifica `PRAGMA foreign_key_check;`, prova `migration:revert` per verificare il rollback, e riapplica `migration:run`.

---

## Step 5 — Valutazioni e vincoli (`AddRatings`)
Crea `src/entities/rating.entity.ts`:
* Relazioni `@ManyToOne` obbligatorie (`nullable: false`, `onDelete: "RESTRICT"`) verso `User` (`userId`) e `Track` (`trackId`).
* `score`: intero da `1` a `5`.
* `reviewText`: `text`, nullable.
* `createdAt` (`@CreateDateColumn()`) e `updatedAt` (`@UpdateDateColumn()`).
* Vincoli a livello classe:
  ```typescript
  @Unique("UQ_rating_user_track", ["user", "track"])
  @Check("CHK_rating_score", "typeof(score) = 'integer' AND score >= 1 AND score <= 5")
  ```
* Aggiungi i lati inversi `@OneToMany` in `User` e `Track`, genera ed esegui `AddRatings`.
* Testa in SQLite che un inserimento con `score = 6` o un duplicato `(userId, trackId)` fallisca, mentre un inserimento valido riesca.

---

## Step 6 — Cancellazione logica (`AddSoftDelete`)
* Aggiungi `@DeleteDateColumn() deletedAt: Date | null;` a `User` e `Track`.
* Genera ed esegui `AddSoftDelete`.
* Crea uno script temporaneo per testare `tracks.softDelete(id)`, `tracks.findOneBy({ id })` (`null`), `tracks.findOne({ where: { id }, withDeleted: true })` (trovato) e `tracks.restore(id)`.

---

## Step 7 — Esporre FK senza join (`@RelationId`)
* In `Rating`, aggiungi:
  ```typescript
  @RelationId((rating: Rating) => rating.user)
  readonly userId: number;

  @RelationId((rating: Rating) => rating.track)
  readonly trackId: number;
  ```
* Verifica via script che `rating.userId` e `rating.trackId` siano valorizzati anche quando `rating.user` è `undefined` (nessuna migrazione richiesta).

---

## Step 8 — Indici e piani di esecuzione (`AddCatalogIndexes`)
* Aggiungi `@Index("IDX_track_release_year_title", ["releaseYear", "title"])` su `Track`.
* Aggiungi `@Index("IDX_rating_track", ["track"])` su `Rating`.
* Confronta `EXPLAIN QUERY PLAN SELECT id, title FROM track WHERE "releaseYear" = 2020 ORDER BY title;` prima e dopo aver generato/eseguito `AddCatalogIndexes`.

---

## Step 9 — Versionamento ottimistico (`AddRatingVersion`)
* Aggiungi `@VersionColumn() version: number;` in `Rating`, genera ed esegui `AddRatingVersion`.
* Simula due client `a` e `b` che leggono lo stesso `Rating` alla versione `1` e prova ad aggiornarlo sia tramite update atomico con `QueryBuilder` (`WHERE id = :id AND version = :version`) sia verificando il comportamento di `ratings.save(...)`.

---

## Step 10 — Colonna virtuale (`@VirtualColumn`)
* In `Track`, aggiungi una `@VirtualColumn` `averageScore: number | null` (`type: "real"`) che calcoli con una subquery SQL `AVG(r."score")` escludendo le valutazioni di utenti con `u."deletedAt" IS NOT NULL`.
* Verifica con `PRAGMA table_info('track')` che nessuna colonna fisica sia stata aggiunta e stampa `track.averageScore` via repository.

---

## Step 11 — Vista SQL per dashboard (`CreateTrackStatistics`)
* Crea `src/entities/track-statistics.view.ts` con `@ViewEntity({ name: "track_statistics", expression: ... })` e `@ViewColumn()` per esporre: `trackId`, `title`, `releaseYear`, `ratingCount` (`COALESCE(..., 0)`), `averageScore`, `playlistCount` (`COALESCE(..., 0)`).
* Escludi i brani cancellati logicamente (`t."deletedAt" IS NULL`) e gli utenti cancellati logicamente (`u."deletedAt" IS NULL`), aggregando separatamente `rating` e `user_playlist_track` in due subquery `LEFT JOIN` per evitare il prodotto cartesiano.
* Genera ed esegui `CreateTrackStatistics`, interroga la vista con `find()` e `createQueryBuilder()`, e verifica in transazione SQL (`BEGIN ... ROLLBACK`) che il `softDelete` di un utente aggiorni dinamicamente i contatori.