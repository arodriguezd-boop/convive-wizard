import fs from 'fs';
import path from 'path';
import { pool } from '../config/database';

async function runMigrations() {
  const migrationsDir = path.join(__dirname, '../../database/migrations');
  const files = fs.readdirSync(migrationsDir).sort();

  const client = await pool.connect();
  try {
    for (const file of files) {
      if (file.endsWith('.sql')) {
        console.log(`Ejecutando migración: ${file}`);
        const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
        await client.query(sql);
      }
    }
    console.log('Migraciones completadas.');
  } catch (error) {
    console.error('Error en migraciones:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();