export interface Config {
  port: number;
  databasePath: string;
  jwtSecret: string;
  adminEmail?: string;
  adminPassword?: string;
}

/** Reads settings from the environment, failing fast if the secret is missing. */
export function loadConfig(env: Record<string, string | undefined>): Config {
  if (!env.JWT_SECRET) throw new Error('JWT_SECRET is not set. Run "npm run setup" first.');
  return {
    port: Number(env.PORT ?? 4000),
    databasePath: env.DATABASE_PATH ?? 'data/events.db',
    jwtSecret: env.JWT_SECRET,
    adminEmail: env.ADMIN_EMAIL,
    adminPassword: env.ADMIN_PASSWORD,
  };
}
