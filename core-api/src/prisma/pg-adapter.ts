import { PrismaPg } from '@prisma/adapter-pg';

const REMOTE_SSL_HOSTS = [
  '.supabase.com',
  '.supabase.co',
  '.render.com',
  '.rlwy.net',
  '.neon.tech',
];

/**
 * Builds a PrismaPg adapter with SSL enabled automatically for managed Postgres
 * providers (Supabase, Render, Neon, Railway) while keeping local Docker/Postgres plain.
 */
export function createPgAdapter(connectionString: string): PrismaPg {
  const lower = connectionString.toLowerCase();
  const isLocal =
    lower.includes('localhost') ||
    lower.includes('127.0.0.1') ||
    lower.includes('@postgres:');

  const needsRemoteSsl =
    !isLocal &&
    (REMOTE_SSL_HOSTS.some((host) => lower.includes(host)) ||
      lower.includes('sslmode=require') ||
      lower.includes('sslmode=no-verify'));

  if (!needsRemoteSsl) {
    return new PrismaPg({ connectionString });
  }

  return new PrismaPg({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });
}
