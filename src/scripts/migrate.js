import path from "path";
import fs from "fs";
import { pool } from "../lib/db.js";
import { logger } from "../lib/logger.js";

const migration_directory = path.join(process.cwd(), "migrations");

const getAllMigrations = function (){
    return fs.readdirSync(migration_directory).filter(file => file.endsWith('.sql'));
} 

const create_migration_table = async function() {             // pool.query takes a query for SQL in a string
    await pool.query(`
        CREATE TABLE IF NOT EXISTS migrations(
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL UNIQUE,
            executed_at TIMESTAMP NOT NULL DEFAULT NOW()
        )`)
}

await create_migration_table();

const read_migration_table = async function(all_migrations) {
    const migrations = await pool.query(`
                        SELECT name FROM migrations
                       `)
    
    const done_migrations = migrations?.rows.map(row => {
        return row.name;
    });

    return all_migrations.filter(name => !done_migrations.includes(name))
}


// running pending migrations
/*
 * The pool manages a collection of database connections. When pool.query()
 * is called, it uses an available connection or creates a new one if needed
 * (subject to the pool's connection limits), and makes the connection available
 * for reuse after the query completes.
 *
 * We use pool.connect() to obtain a dedicated database connection (client)
 * from the connection pool. Transactions must execute on the same connection,
 * which is why we use client.query() instead of pool.query().
 *
 * BEGIN starts a transaction, COMMIT permanently saves all changes, and
 * ROLLBACK undoes all changes made within the transaction if an error occurs.
 *
 * This ensures that executing a migration and recording its name in the
 * migrations table happen together. If either operation fails, both changes
 * are rolled back, preventing an incomplete migration from being recorded.
 *
 * Finally, client.release() returns the connection to the pool for reuse.
 */

const run_migration = async function(fileName) {
    const p = path.join(migration_directory, fileName);
    const sql = fs.readFileSync(p, 'utf-8');

    const client = await pool.connect()

    try{
        await client.query('BEGIN');
        await client.query(sql);
        // $1 is the first parameter, $2 is the second parameter, and the array supplies their actual values in order.
        await client.query('INSERT INTO migrations (name) VALUES ($1)', [fileName]);
        await client.query('COMMIT');
        
        logger.info(`migrations completed: ${fileName}`);

    }catch(error){
        await client.query('ROLLBACK')
        throw error;
    }finally{
        client.release();
    }
}

const migrate = async function() {
    await pool.query(`SELECT name FROM migrations`)
    const all_migrations = getAllMigrations();

    const pending_migrations = await read_migration_table(all_migrations);

    for(const fileName of pending_migrations) {
        await run_migration(fileName);
    }

    if(pending_migrations.length == 0) {
        logger.info("No pending migrations")
    }

    logger.info('All migrations completed')
}

await migrate().catch(err => {
    logger.error({err: err}, 'Migrations failed');
    process.exit(1);
})
.finally(() => pool.end());






