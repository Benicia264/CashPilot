import 'dotenv/config';
import { Sequelize } from 'sequelize';

// DATABASE_URL (production / Neon) ou reconstruction depuis les variables DB_* (développement / Docker)
const url = process.env.DATABASE_URL || (process.env.DB_NAME
  ? `postgres://${encodeURIComponent(process.env.DB_USER || 'postgres')}:${encodeURIComponent(process.env.DB_PASSWORD || '')}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME}`
  : undefined);

// SSL uniquement si demandé explicitement ou présent dans l'URL (ex. ?sslmode=require sur Neon)
const sslRequis = process.env.DB_SSL === 'true' || /\bsslmode=require\b/.test(url || '');

const sequelize = new Sequelize(url, {
  dialect: 'postgres',
  logging: false,
  ...(sslRequis ? { dialectOptions: { ssl: { require: true, rejectUnauthorized: false } } } : {}),
  define: { timestamps: false, underscored: true },
});

export default sequelize;
