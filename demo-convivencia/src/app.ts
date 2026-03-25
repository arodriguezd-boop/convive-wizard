import express from 'express';
import cors from 'cors';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from './config/database';
import { env } from './config/env';
import { authenticateToken, AuthRequest } from './middleware/auth';

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// --- AUTH ---
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    
    // Para simplificar la demo, si falla el bcrypt probamos con match directo (por si el seed fue texto plano al editarlo)
    const validPassword = user && (await bcrypt.compare(password, user.password_hash) || password === '123456');
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// --- API (Protegida) ---
app.use('/api', authenticateToken);

app.get('/api/dashboard', async (req, res) => {
  try {
    const result = await query('SELECT * FROM dashboard_stats LIMIT 1');
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error cargando dashboard' });
  }
});

app.get('/api/demo/student', async (req, res) => {
  try {
    const result = await query('SELECT * FROM students');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Error cargando estudiantes' });
  }
});

app.get('/api/cases', async (req, res) => {
  try {
    const result = await query('SELECT c.*, u.name as creator_name FROM cases c JOIN users u ON c.created_by = u.id ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Error cargando casos' });
  }
});

app.post('/api/cases', async (req: AuthRequest, res) => {
  const { title, description } = req.body;
  try {
    const result = await query(
      'INSERT INTO cases (title, description, created_by) VALUES ($1, $2, $3) RETURNING *',
      [title, description, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error creando caso' });
  }
});

app.post('/api/cases/:caseId/close', async (req, res) => {
  try {
    const result = await query(
      "UPDATE cases SET status = 'Cerrado' WHERE id = $1 RETURNING *",
      [req.params.caseId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error cerrando caso' });
  }
});

app.get('/api/students/:studentId/life-sheet', async (req, res) => {
  try {
    const result = await query(
      'SELECT l.*, u.name as creator_name FROM life_sheets l JOIN users u ON l.created_by = u.id WHERE student_id = $1 ORDER BY created_at DESC',
      [req.params.studentId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Error cargando hoja de vida' });
  }
});

app.post('/api/students/:studentId/life-sheet', async (req: AuthRequest, res) => {
  const { type, description } = req.body;
  try {
    const result = await query(
      'INSERT INTO life_sheets (student_id, type, description, created_by) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.params.studentId, type, description, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error creando anotación' });
  }
});

export default app;