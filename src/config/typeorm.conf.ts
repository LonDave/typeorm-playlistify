import { DataSource } from "typeorm"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const configDir = dirname(fileURLToPath(import.meta.url));

export const AppDataSource = new DataSource({
    type: "better-sqlite3",
    database: join(configDir, "..", "db", "PlayListify.sqlite"),
    entities: [join(configDir, "..", "entities", "*.ts")],
    migrations: [join(configDir, "..", "migrations", "*.ts")],
    synchronize: false,
    logging: true
})