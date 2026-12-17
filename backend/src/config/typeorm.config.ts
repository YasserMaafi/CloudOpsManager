import 'dotenv/config';
import { DataSource } from 'typeorm';
import { validateEnvironment } from './validate-environment.js';

validateEnvironment(process.env);

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'cloudops',
  password: process.env.DB_PASSWORD ?? 'cloudops_dev_password',
  database: process.env.DB_DATABASE ?? 'cloudops',
  entities: ['dist/**/*.entity.js'],
  migrations: ['dist/migrations/*.js'],
  synchronize: false,
});
