import { SQL } from 'bun';

const databaseUrl = Bun.env.DATABASE_URL ?? null;

export const database = databaseUrl === null ? null : new SQL(databaseUrl);