import { DataSource } from 'typeorm';

if (!process.env['DATABASE_URL']) {
  throw new Error('DATABASE_URL environment variable is required for migrations');
}

const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env['DATABASE_URL'],
  synchronize: false,
  logging: true,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
});

export default AppDataSource;
