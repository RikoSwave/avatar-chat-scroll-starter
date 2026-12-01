// Provided: you do not need to change this file.
const { DataSource } = require("typeorm");
const Message = require("../entities/Message");

const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
    entities: [Message],

    // The table already exists and the whole class shares it.
    // synchronize: false tells TypeORM to read the table as-is and NEVER
    // create, alter, or drop anything to make it match the entity.
    // Do not change this to true.
    // Either way... your user doesn't have create, alter, or drop access to the table. It is read-only.
    synchronize: false,
    logging: false,
});

module.exports = AppDataSource;
