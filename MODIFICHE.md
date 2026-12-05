# Modifiche necessarie

- **TypeScript e TypeORM:** TypeScript portato a `5.9.3`; abilitate `experimentalDecorators` e `emitDecoratorMetadata`. `strictPropertyInitialization` e' disattivato, quindi i campi delle entity non richiedono `!`.
- **ESM:** gli script TypeORM usano `typeorm-ts-node-esm`; `start` e `seed` usano il loader `node --loader ts-node/esm`.

  ```powershell
  "start": "node --loader ts-node/esm src/index.ts",
  "seed": "node --loader ts-node/esm src/seed/seed.ts",
  "typeorm": "typeorm-ts-node-esm",
  "migration:run": "typeorm-ts-node-esm migration:run -d src/config/typeorm.conf.ts",
  "migration:revert": "typeorm-ts-node-esm migration:revert -d src/config/typeorm.conf.ts",
  "migration:show": "typeorm-ts-node-esm migration:show -d src/config/typeorm.conf.ts",
  "migration:generate": "typeorm-ts-node-esm migration:generate -d src/config/typeorm.conf.ts",
  "migration:create": "typeorm migration:create"
  ```

- **Resolver ts-node:** aggiunto alla radice di `tsconfig.json` (fuori da `compilerOptions`):
  ```json
  "ts-node": {
    "experimentalResolver": true
  }
  ```
  Con NodeNext, permette a ts-node di risolvere import come `./user.entity.js` verso il sorgente `user.entity.ts`.
- **Import TypeScript:** `verbatimModuleSyntax` e' impostato esplicitamente a `false`:
  ```json
  "verbatimModuleSyntax": false
  ```
  TypeScript puo' quindi eliminare gli import usati solo come tipi, come quelli emessi dal generatore TypeORM. ESM resta attivo grazie a `module: "nodenext"` e `"type": "module"`.
- **DataSource:** sostituito `__dirname` con `fileURLToPath(import.meta.url)`, compatibile con i moduli ES.
- **Migrazione:** corretto lo script `migration:generate` e generata `InitialSchema`.

Il seed inizialmente falliva perche' le tabelle non esistevano. E' stata applicata la migrazione e poi il seed e' terminato con successo. Per ripetere:

  ```powershell
  npm run migration:run
  npm run seed
  ```
