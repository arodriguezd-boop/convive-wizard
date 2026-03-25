import dotenv from 'dotenv';
dotenv.config();

export const env = {
  PORT: process.env.PORT || 3000,
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://localhost:5432/convivencia_demo',
  JWT_SECRET: process.env.JWT_SECRET || 'super-secret-demo-key-change-in-prod',
};