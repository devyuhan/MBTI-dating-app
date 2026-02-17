import fs from 'fs';
import path from 'path';
import { pool } from '../config/database';

async function runMigrations(): Promise<void> {
  try {
    console.log('Running database migrations...');

    const migrationsDir: string = path.join(__dirname, 'migrations');
    const files: string[] = fs.readdirSync(migrationsDir).sort();

    for (const file of files) {
      if (file.endsWith('.sql')) {
        console.log(`Running migration: ${file}`);
        const sql: string = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
        await pool.query(sql);
        console.log(`Completed migration: ${file}`);
      }
    }

    console.log('\nAll migrations completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
}

runMigrations();
