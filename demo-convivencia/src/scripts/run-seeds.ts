import fs from 'fs';
import path from 'path';
import { pool } from '../config/database';

async function runSeeds() {
  const seedsDir = path.join(__dirname, '../../database/seeds');
  const files = fs.readdirSync(seedsDir).sort();

  const client = await pool.connect();
  try {
    for (const file of files) {
      if (file.endsWith('.sql')) {
        console.log(`Ejecutando seed: ${file}`);
        const sql = fs.readFileSync(path.join(seedsDir, file), 'utf-8');
        await client.query(sql);
      }
    }
    console.log('Seeds completados.');
  } catch (error) {
    console.error('Error en seeds:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runSeeds();